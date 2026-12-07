import { githubService } from '@/services/github'
import { aiService } from '@/services/ai'
import { buildDocumentationPrompt, parseAIResponse } from '@/services/ai/prompts'
import { prisma } from '@/lib/prisma'
import {
  GitHubRepository,
  GitHubTreeItem,
  GeneratedDoc,
  DocumentType,
  AnalysisStatus,
} from '@/types'

interface DocGenerationOptions {
  repositoryId: string
  userId: string
  accessToken: string
  types: DocumentType[]
  branch?: string
}

export class DocumentationService {
  async generate(options: DocGenerationOptions): Promise<GeneratedDoc[]> {
    const { repositoryId, userId, accessToken, types, branch = 'main' } = options

    const results: GeneratedDoc[] = []

    for (const type of types) {
      try {
        await this.updateDocStatus(repositoryId, userId, type, AnalysisStatus.IN_PROGRESS)

        const github = new (await import('@/services/github')).GitHubService(accessToken)

        const repo = await prisma.repository.findUnique({
          where: { id: repositoryId },
        })

        if (!repo) {
          throw new Error('Repository not found')
        }

        const { owner, repo: repoName } = this.parseRepoUrl(repo.htmlUrl)

        const [tree, keyFilesContent, existingDocs] = await Promise.all([
          github.getRepositoryTree(owner, repoName, branch),
          this.getKeyFilesContent(github, owner, repoName, branch),
          this.getExistingDocs(github, owner, repoName, branch),
        ])

        const fileStructure = this.buildFileStructure(tree)
        const repoInfo = this.buildRepoInfo(repo)

        const prompt = buildDocumentationPrompt(type, repoInfo, fileStructure, keyFilesContent, existingDocs)

        const response = await aiService.complete({
          messages: [
            { role: 'system', content: (await import('@/services/ai/prompts')).SYSTEM_PROMPTS.documentation },
            { role: 'user', content: prompt },
          ],
          temperature: 0.3,
          maxTokens: 8192,
        })

        const doc = this.parseDocumentation(response.content, type)

        await this.saveDocumentation(repositoryId, userId, type, doc, response.usage.totalTokens, response.model)

        await this.updateDocStatus(repositoryId, userId, type, AnalysisStatus.COMPLETED)

        await this.incrementUsageStats(userId, 'docs')

        results.push(doc)
      } catch (error) {
        await this.updateDocStatus(repositoryId, userId, type, AnalysisStatus.FAILED, error instanceof Error ? error.message : 'Unknown error')
        throw error
      }
    }

    return results
  }

  private parseRepoUrl(url: string): { owner: string; repo: string } {
    const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/)
    if (!match) throw new Error('Invalid GitHub URL')
    return { owner: match[1], repo: match[2] }
  }

  private async getKeyFilesContent(
    github: any,
    owner: string,
    repo: string,
    branch: string
  ): Promise<string> {
    const keyFiles = [
      'package.json', 'tsconfig.json', 'next.config.js', 'next.config.ts',
      'README.md', 'README.txt', 'README.rst',
      'pyproject.toml', 'requirements.txt', 'setup.py', 'Cargo.toml',
      'go.mod', 'pom.xml', 'build.gradle', 'build.gradle.kts',
      'src/', 'lib/', 'app/', 'pages/', 'components/', 'hooks/', 'utils/',
      'api/', 'routes/', 'controllers/', 'services/', 'models/', 'schemas/',
      '.github/workflows/', 'docker-compose.yml', 'Dockerfile',
      'tailwind.config.js', 'tailwind.config.ts',
    ]

    const results: string[] = []
    for (const file of keyFiles) {
      try {
        if (file.endsWith('/')) {
          const tree = await github.getRepositoryTree(owner, repo, branch)
          const dirFiles = tree
            .filter((t: any) => t.path.startsWith(file) && t.type === 'blob')
            .slice(0, 10)
          for (const f of dirFiles) {
            try {
              const content = await github.getFileContent(owner, repo, f.path, branch)
              if (content.length < 5000) {
                results.push(`=== ${f.path} ===\n${content}`)
              }
            } catch {}
          }
        } else {
          const content = await github.getFileContent(owner, repo, file, branch)
          if (content && content.length < 10000) {
            results.push(`=== ${file} ===\n${content}`)
          }
        }
      } catch {
        // File doesn't exist
      }
    }
    return results.join('\n\n')
  }

  private async getExistingDocs(
    github: any,
    owner: string,
    repo: string,
    branch: string
  ): Promise<string> {
    const docFiles = [
      'README.md', 'README.txt', 'README.rst',
      'CONTRIBUTING.md', 'CONTRIBUTING.txt',
      'CHANGELOG.md', 'CHANGELOG.txt', 'CHANGES.md',
      'ARCHITECTURE.md', 'ARCHITECTURE.txt', 'DESIGN.md',
      'API.md', 'API_DOCS.md', 'docs/API.md', 'docs/api.md',
      'LICENSE', 'LICENSE.md', 'LICENSE.txt',
      'CODE_OF_CONDUCT.md', 'SECURITY.md',
    ]

    const results: string[] = []
    for (const file of docFiles) {
      try {
        const content = await github.getFileContent(owner, repo, file, branch)
        if (content) {
          results.push(`=== ${file} ===\n${content}`)
        }
      } catch {}
    }
    return results.join('\n\n')
  }

  private buildFileStructure(tree: GitHubTreeItem[]): string {
    const dirs = new Map<string, string[]>()
    const files: string[] = []

    for (const item of tree) {
      if (item.type === 'tree') {
        const parent = item.path.substring(0, item.path.lastIndexOf('/')) || 'root'
        if (!dirs.has(parent)) dirs.set(parent, [])
        dirs.get(parent)!.push(`📁 ${item.path.split('/').pop()}/`)
      } else {
        const ext = item.path.split('.').pop() || ''
        const icon = this.getFileIcon(ext)
        files.push(`${icon} ${item.path}`)
      }
    }

    let structure = 'DIRECTORY STRUCTURE:\n'
    for (const [dir, items] of dirs) {
      structure += `\n${dir}/\n`
      for (const item of items.slice(0, 20)) {
        structure += `  ${item}\n`
      }
      if (items.length > 20) {
        structure += `  ... and ${items.length - 20} more\n`
      }
    }
    structure += '\nKEY FILES:\n'
    for (const file of files.slice(0, 50)) {
      structure += `  ${file}\n`
    }
    if (files.length > 50) {
      structure += `  ... and ${files.length - 50} more files\n`
    }

    return structure
  }

  private getFileIcon(ext: string): string {
    const icons: Record<string, string> = {
      ts: '📄', tsx: '⚛️', js: '📄', jsx: '⚛️',
      py: '🐍', rs: '🦀', go: '🐹', java: '☕',
      cs: '🔷', cpp: '📄', c: '📄', h: '📄',
      json: '📋', yaml: '📋', yml: '📋', toml: '📋',
      md: '📝', txt: '📝', html: '🌐', css: '🎨',
      scss: '🎨', sass: '🎨', less: '🎨',
      dockerfile: '🐳', sql: '🗄️', sh: '💻', bash: '💻',
    }
    return icons[ext.toLowerCase()] || '📄'
  }

  private buildRepoInfo(repo: any): string {
    return `
Repository: ${repo.fullName}
Description: ${repo.description || 'No description'}
URL: ${repo.htmlUrl}
Language: ${repo.language || 'Not specified'}
Default Branch: ${repo.defaultBranch}
Stars: ${repo.stargazersCount}
Forks: ${repo.forksCount}
Topics: ${repo.topics.join(', ') || 'None'}
License: ${repo.license || 'None'}
Created: ${repo.createdAt}
`
  }

  private parseDocumentation(content: string, type: DocumentType): GeneratedDoc {
    const titles: Record<DocumentType, string> = {
      README: 'README.md',
      API_DOCS: 'API Documentation',
      CONTRIBUTING: 'Contributing Guidelines',
      CHANGELOG: 'Changelog',
      ARCHITECTURE: 'Architecture Documentation',
    }

    const filePaths: Record<DocumentType, string> = {
      README: 'README.md',
      API_DOCS: 'docs/API.md',
      CONTRIBUTING: 'CONTRIBUTING.md',
      CHANGELOG: 'CHANGELOG.md',
      ARCHITECTURE: 'docs/ARCHITECTURE.md',
    }

    const sections = this.extractSections(content)

    return {
      type,
      title: titles[type],
      content,
      filePath: filePaths[type],
      sections,
    }
  }

  private extractSections(content: string): Array<{ title: string; content: string; level: number }> {
    const sections: Array<{ title: string; content: string; level: number }> = []
    const lines = content.split('\n')
    let currentSection: { title: string; content: string; level: number } | null = null

    for (const line of lines) {
      const headingMatch = line.match(/^(#{1,6})\s+(.+)$/)
      if (headingMatch) {
        if (currentSection) {
          sections.push(currentSection)
        }
        currentSection = {
          title: headingMatch[2].trim(),
          content: '',
          level: headingMatch[1].length,
        }
      } else if (currentSection) {
        currentSection.content += line + '\n'
      }
    }

    if (currentSection) {
      sections.push(currentSection)
    }

    return sections
  }

  private async updateDocStatus(
    repositoryId: string,
    userId: string,
    type: DocumentType,
    status: AnalysisStatus,
    errorMessage?: string
  ) {
    await prisma.generatedDocumentation.updateMany({
      where: { repositoryId, userId, type, status: { in: [AnalysisStatus.PENDING, AnalysisStatus.IN_PROGRESS] } },
      data: { status, errorMessage },
    })
  }

  private async saveDocumentation(
    repositoryId: string,
    userId: string,
    type: DocumentType,
    doc: GeneratedDoc,
    tokensUsed: number,
    modelUsed: string
  ) {
    await prisma.generatedDocumentation.create({
      data: {
        repositoryId,
        userId,
        type,
        title: doc.title,
        content: doc.content,
        filePath: doc.filePath,
        tokensUsed,
        modelUsed,
        status: AnalysisStatus.COMPLETED,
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

export const docsService = new DocumentationService()
export default docsService