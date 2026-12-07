import { githubService } from '@/services/github'
import { aiService } from '@/services/ai'
import { buildPRReviewPrompt, parseAIResponse } from '@/services/ai/prompts'
import { prisma } from '@/lib/prisma'
import {
  GitHubPullRequest,
  GitHubFile,
  PRReviewResult,
  AnalysisStatus,
  RiskLevel,
} from '@/types'

interface PRReviewOptions {
  repositoryId: string
  userId: string
  accessToken: string
  prNumber: number
}

export class PRReviewService {
  async reviewPR(options: PRReviewOptions): Promise<PRReviewResult> {
    const { repositoryId, userId, accessToken, prNumber } = options

    await this.updateReviewStatus(repositoryId, userId, prNumber, AnalysisStatus.IN_PROGRESS)

    try {
      const github = new (await import('@/services/github')).GitHubService(accessToken)

      const repo = await prisma.repository.findUnique({
        where: { id: repositoryId },
      })

      if (!repo) {
        throw new Error('Repository not found')
      }

      const { owner, repo: repoName } = this.parseRepoUrl(repo.htmlUrl)

      const [pr, files, commits] = await Promise.all([
        github.getPullRequest(owner, repoName, prNumber),
        github.getPullRequestFiles(owner, repoName, prNumber),
        github.getPullRequestCommits(owner, repoName, prNumber),
      ])

      const diffs = await this.getDiffs(github, owner, repoName, files)
      const changedFiles = this.buildChangedFiles(files, diffs)

      const prInfo = this.buildPRInfo(pr, commits)
      const filesInfo = this.buildFilesInfo(files)

      const prompt = buildPRReviewPrompt(prInfo, filesInfo, diffs)

      const response = await aiService.complete({
        messages: [
          { role: 'system', content: (await import('@/services/ai/prompts')).SYSTEM_PROMPTS.prReview },
          { role: 'user', content: prompt },
        ],
        temperature: 0.2,
        maxTokens: 8192,
      })

      const review = parseAIResponse<PRReviewResult>(response.content)

      await this.saveReview(repositoryId, userId, pr, review, changedFiles, response.usage.totalTokens, response.model)

      await this.updateReviewStatus(repositoryId, userId, prNumber, AnalysisStatus.COMPLETED)

      await this.incrementUsageStats(userId, 'reviews')

      return review
    } catch (error) {
      await this.updateReviewStatus(repositoryId, userId, prNumber, AnalysisStatus.FAILED, error instanceof Error ? error.message : 'Unknown error')
      throw error
    }
  }

  private parseRepoUrl(url: string): { owner: string; repo: string } {
    const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/)
    if (!match) throw new Error('Invalid GitHub URL')
    return { owner: match[1], repo: match[2] }
  }

  private async getDiffs(
    github: any,
    owner: string,
    repo: string,
    files: GitHubFile[]
  ): Promise<string> {
    const diffs: string[] = []

    for (const file of files.slice(0, 20)) {
      if (file.patch) {
        diffs.push(`=== ${file.filename} ===${file.patch}`)
      } else if (file.status === 'added') {
        try {
          const content = await github.getFileContent(owner, repo, file.filename, file.sha)
          diffs.push(`=== ${file.filename} (NEW FILE) ===\n${content}`)
        } catch {
          diffs.push(`=== ${file.filename} (NEW FILE) ===\n[Could not fetch content]`)
        }
      } else if (file.status === 'removed') {
        diffs.push(`=== ${file.filename} (REMOVED) ===\n[File deleted]`)
      }
    }

    return diffs.join('\n\n')
  }

  private buildChangedFiles(files: GitHubFile[], diffs: string): any[] {
    return files.map(file => ({
      filename: file.filename,
      status: file.status,
      additions: file.additions,
      deletions: file.deletions,
      patch: file.patch,
    }))
  }

  private buildPRInfo(pr: GitHubPullRequest, commits: GitHubCommit[]): string {
    return `
PR #${pr.number}: ${pr.title}
Author: ${pr.user.login}
State: ${pr.state}
Base: ${pr.base.ref} (${pr.base.sha.substring(0, 7)})
Head: ${pr.head.ref} (${pr.head.sha.substring(0, 7)})
Created: ${pr.created_at}
Updated: ${pr.updated_at}
${pr.merged_at ? `Merged: ${pr.merged_at}` : ''}
Additions: +${pr.additions}
Deletions: -${pr.deletions}
Changed Files: ${pr.changed_files}

Description:
${pr.body || 'No description provided'}

Commits (${commits.length}):
${commits.slice(0, 10).map(c => `- ${c.sha.substring(0, 7)}: ${c.commit.message.split('\n')[0]}`).join('\n')}
${commits.length > 10 ? `... and ${commits.length - 10} more commits` : ''}
`
  }

  private buildFilesInfo(files: GitHubFile[]): string {
    return files.map(f => `
File: ${f.filename}
Status: ${f.status}
Additions: +${f.additions}
Deletions: -${f.deletions}
Changes: ${f.changes}
`).join('\n')
  }

  private async updateReviewStatus(
    repositoryId: string,
    userId: string,
    prNumber: number,
    status: AnalysisStatus,
    errorMessage?: string
  ) {
    await prisma.pullRequestReview.updateMany({
      where: { repositoryId, userId, prNumber, status: { in: [AnalysisStatus.PENDING, AnalysisStatus.IN_PROGRESS] } },
      data: {
        status,
        errorMessage,
        startedAt: status === AnalysisStatus.IN_PROGRESS ? new Date() : undefined,
        completedAt: status === AnalysisStatus.COMPLETED || status === AnalysisStatus.FAILED ? new Date() : undefined,
      },
    })
  }

  private async saveReview(
    repositoryId: string,
    userId: string,
    pr: GitHubPullRequest,
    review: PRReviewResult,
    changedFiles: any[],
    tokensUsed: number,
    modelUsed: string
  ) {
    await prisma.pullRequestReview.create({
      data: {
        repositoryId,
        userId,
        prNumber: pr.number,
        prTitle: pr.title,
        prUrl: pr.html_url,
        prAuthor: pr.user.login,
        prBaseBranch: pr.base.ref,
        prHeadBranch: pr.head.ref,
        reviewType: 'PULL_REQUEST',
        riskLevel: review.riskLevel,
        executiveSummary: review.executiveSummary,
        changedFiles,
        aiFeedback: review.aiFeedback,
        suggestedImprovements: review.suggestedImprovements,
        strengths: review.strengths,
        issues: review.issues,
        tokensUsed,
        modelUsed,
        status: AnalysisStatus.COMPLETED,
        completedAt: new Date(),
      },
    })
  }

  private async incrementUsageStats(userId: string, type: 'analyses' | 'reviews' | 'docs') {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    await prisma.usageStat.upsert({
      where: { userId_date: { userId, date: today } },
      update: { [`${type}Count`]: { increment: 1 } },
      create: { userId, date: today, [`${type}Count`]: 1 },
    })
  }
}

export const reviewService = new PRReviewService()
export default reviewService