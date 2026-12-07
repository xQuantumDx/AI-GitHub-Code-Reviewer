import { Octokit } from 'octokit'
import { GitHubRepository, GitHubPullRequest, GitHubFile, GitHubCommit, GitHubTreeItem } from '@/types'

class GitHubService {
  private octokit: Octokit | null = null

  constructor(accessToken?: string) {
    if (accessToken) {
      this.octokit = new Octokit({ auth: accessToken })
    }
  }

  setToken(accessToken: string) {
    this.octokit = new Octokit({ auth: accessToken })
  }

  getClient(): Octokit {
    if (!this.octokit) {
      throw new Error('GitHub client not initialized. Provide an access token.')
    }
    return this.octokit
  }

  async getRepository(owner: string, repo: string): Promise<GitHubRepository> {
    const { data } = await this.getClient().rest.repos.get({ owner, repo })
    return data as GitHubRepository
  }

  async getRepositoryById(githubId: number): Promise<GitHubRepository> {
    const { data } = await this.getClient().rest.repos.getById({ repo_id: githubId })
    return data as GitHubRepository
  }

  async getUserRepositories(accessToken: string, options: { perPage?: number; page?: number } = {}): Promise<GitHubRepository[]> {
    const octokit = new Octokit({ auth: accessToken })
    const { data } = await octokit.rest.repos.listForAuthenticatedUser({
      per_page: options.perPage ?? 100,
      page: options.page ?? 1,
      sort: 'updated',
      direction: 'desc',
      type: 'all',
    })
    return data as GitHubRepository[]
  }

  async getOrganizationRepositories(org: string, accessToken: string): Promise<GitHubRepository[]> {
    const octokit = new Octokit({ auth: accessToken })
    const { data } = await octokit.rest.repos.listForOrg({
      org,
      per_page: 100,
      type: 'all',
    })
    return data as GitHubRepository[]
  }

  async getRepositoryTree(owner: string, repo: string, branch: string = 'main'): Promise<GitHubTreeItem[]> {
    const { data: ref } = await this.getClient().rest.git.getRef({ owner, repo, ref: `heads/${branch}` })
    const { data: tree } = await this.getClient().rest.git.getTree({
      owner,
      repo,
      tree_sha: ref.object.sha,
      recursive: '1',
    })
    return tree.tree as GitHubTreeItem[]
  }

  async getFileContent(owner: string, repo: string, path: string, branch?: string): Promise<string> {
    const { data } = await this.getClient().rest.repos.getContent({
      owner,
      repo,
      path,
      ref: branch,
    })
    if ('content' in data && data.content) {
      return Buffer.from(data.content, 'base64').toString('utf-8')
    }
    throw new Error('File not found or is a directory')
  }

  async getMultipleFiles(owner: string, repo: string, paths: string[], branch?: string): Promise<Map<string, string>> {
    const results = new Map<string, string>()
    await Promise.all(
      paths.map(async (path) => {
        try {
          const content = await this.getFileContent(owner, repo, path, branch)
          results.set(path, content)
        } catch {
          results.set(path, '')
        }
      })
    )
    return results
  }

  async getPullRequest(owner: string, repo: string, pullNumber: number): Promise<GitHubPullRequest> {
    const { data } = await this.getClient().rest.pulls.get({ owner, repo, pull_number: pullNumber })
    return data as GitHubPullRequest
  }

  async getPullRequestFiles(owner: string, repo: string, pullNumber: number): Promise<GitHubFile[]> {
    const { data } = await this.getClient().rest.pulls.listFiles({ owner, repo, pull_number: pullNumber })
    return data as GitHubFile[]
  }

  async getPullRequestCommits(owner: string, repo: string, pullNumber: number): Promise<GitHubCommit[]> {
    const { data } = await this.getClient().rest.pulls.listCommits({ owner, repo, pull_number: pullNumber })
    return data as GitHubCommit[]
  }

  async getPullRequestReviews(owner: string, repo: string, pullNumber: number) {
    const { data } = await this.getClient().rest.pulls.listReviews({ owner, repo, pull_number: pullNumber })
    return data
  }

  async getRepositoryLanguages(owner: string, repo: string): Promise<Record<string, number>> {
    const { data } = await this.getClient().rest.repos.listLanguages({ owner, repo })
    return data
  }

  async getRepositoryTopics(owner: string, repo: string): Promise<string[]> {
    const { data } = await this.getClient().rest.repos.getAllTopics({ owner, repo })
    return data.names
  }

  async getRepositoryLicense(owner: string, repo: string): Promise<string | null> {
    try {
      const { data } = await this.getClient().rest.repos.getLicense({ owner, repo })
      return data.license?.spdx_id ?? null
    } catch {
      return null
    }
  }

  async getDependencyGraph(owner: string, repo: string) {
    try {
      const { data } = await this.getClient().rest.repos.getDependencyGraphDiff({
        owner,
        repo,
        basehead: 'main',
      })
      return data
    } catch {
      return null
    }
  }

  async searchCode(owner: string, repo: string, query: string) {
    const { data } = await this.getClient().rest.search.code({
      q: `${query} repo:${owner}/${repo}`,
      per_page: 30,
    })
    return data.items
  }

  async getContributors(owner: string, repo: string) {
    const { data } = await this.getClient().rest.repos.listContributors({ owner, repo, per_page: 100 })
    return data
  }

  async getReleases(owner: string, repo: string) {
    const { data } = await this.getClient().rest.repos.listReleases({ owner, repo, per_page: 10 })
    return data
  }

  async createPullRequestReview(
    owner: string,
    repo: string,
    pullNumber: number,
    body: string,
    event: 'COMMENT' | 'APPROVE' | 'REQUEST_CHANGES' = 'COMMENT',
    comments: Array<{ path: string; line: number; body: string }> = []
  ) {
    const { data } = await this.getClient().rest.pulls.createReview({
      owner,
      repo,
      pull_number: pullNumber,
      body,
      event,
      comments: comments.map(c => ({
        path: c.path,
        line: c.line,
        body: c.body,
      })),
    })
    return data
  }

  async createCheckRun(
    owner: string,
    repo: string,
    name: string,
    headSha: string,
    status: 'queued' | 'in_progress' | 'completed',
    conclusion?: 'success' | 'failure' | 'neutral' | 'cancelled' | 'skipped' | 'timed_out' | 'action_required',
    output?: { title: string; summary: string; text?: string }
  ) {
    const { data } = await this.getClient().rest.checks.create({
      owner,
      repo,
      name,
      head_sha: headSha,
      status,
      conclusion,
      output,
    })
    return data
  }

  async updateCheckRun(
    owner: string,
    repo: string,
    checkRunId: number,
    status: 'queued' | 'in_progress' | 'completed',
    conclusion?: 'success' | 'failure' | 'neutral' | 'cancelled' | 'skipped' | 'timed_out' | 'action_required',
    output?: { title: string; summary: string; text?: string }
  ) {
    const { data } = await this.getClient().rest.checks.update({
      owner,
      repo,
      check_run_id: checkRunId,
      status,
      conclusion,
      output,
    })
    return data
  }

  async getUser(accessToken: string) {
    const octokit = new Octokit({ auth: accessToken })
    const { data } = await octokit.rest.users.getAuthenticated()
    return data
  }

  async getInstallationRepositories(installationId: number) {
    const { data } = await this.getClient().rest.apps.listReposAccessibleToInstallation({
      installation_id: installationId,
      per_page: 100,
    })
    return data.repositories
  }
}

export const githubService = new GitHubService()
export default githubService