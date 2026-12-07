import { githubService } from '@/services/github'
import { aiService } from '@/services/ai'
import { buildRepositoryAnalysisPrompt, parseAIResponse } from '@/services/ai/prompts'
import { prisma } from '@/lib/prisma'
import {
  GitHubRepository,
  GitHubTreeItem,
  RepositoryAnalysis,
  AnalysisStatus,
} from '@/types'

interface AnalysisOptions {
  repositoryId: string
  userId: string
  accessToken: string
  branch?: string
}

export class RepositoryAnalysisService {
  async analyze(options: AnalysisOptions): Promise<RepositoryAnalysis> {
    const { repositoryId, userId, accessToken, branch = 'main' } = options

    await this.updateAnalysisStatus(repositoryId, userId, AnalysisStatus.IN_PROGRESS)

    try {
      const github = new (await import('@/services/github')).GitHubService(accessToken)

      const repo = await prisma.repository.findUnique({
        where: { id: repositoryId },
      })

      if (!repo) {
        throw new Error('Repository not found')
      }

      const { owner, repo: repoName } = this.parseRepoUrl(repo.htmlUrl)

      const [tree, languages, topics, license, keyFilesContent] = await Promise.all([
        github.getRepositoryTree(owner, repoName, branch),
        github.getRepositoryLanguages(owner, repoName),
        github.getRepositoryTopics(owner, repoName),
        github.getRepositoryLicense(owner, repoName),
        this.getKeyFilesContent(github, owner, repoName, branch),
      ])

      const fileStructure = this.buildFileStructure(tree)
      const repoInfo = this.buildRepoInfo(repo, languages, topics, license)
      const frameworks = this.detectFrameworks(tree, keyFilesContent)
      const dependencies = await this.getDependencies(github, owner, repoName, branch)

      const prompt = buildRepositoryAnalysisPrompt(
        repoInfo,
        fileStructure,
        keyFilesContent,
        Object.keys(languages),
        frameworks,
        JSON.stringify(dependencies, null, 2)
      )

      const response = await aiService.complete({
        messages: [
          { role: 'system', content: (await import('@/services/ai/prompts')).SYSTEM_PROMPTS.repositoryAnalysis },
          { role: 'user', content: prompt },
        ],
        temperature: 0.2,
        maxTokens: 8192,
      })

      const analysis = parseAIResponse<RepositoryAnalysis>(response.content)

      await this.saveAnalysis(repositoryId, userId, analysis, response.usage.totalTokens, response.model)

      await this.updateAnalysisStatus(repositoryId, userId, AnalysisStatus.COMPLETED)

      await this.updateRepositoryLastAnalyzed(repositoryId)

      await this.incrementUsageStats(userId, 'analyses')

      return analysis
    } catch (error) {
      await this.updateAnalysisStatus(repositoryId, userId, AnalysisStatus.FAILED, error instanceof Error ? error.message : 'Unknown error')
      throw error
    }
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
      'vite.config.ts', 'webpack.config.js', 'rollup.config.js',
      'README.md', 'README.txt', 'README.rst',
      'pyproject.toml', 'requirements.txt', 'setup.py', 'Cargo.toml',
      'go.mod', 'pom.xml', 'build.gradle', 'build.gradle.kts',
      '.github/workflows/ci.yml', '.github/workflows/main.yml',
      'docker-compose.yml', 'Dockerfile', 'docker-compose.yaml',
      'tailwind.config.js', 'tailwind.config.ts',
      'eslint.config.js', 'eslint.config.ts', '.eslintrc.js',
      'prettier.config.js', '.prettierrc',
    ]

    const results: string[] = []
    for (const file of keyFiles) {
      try {
        const content = await github.getFileContent(owner, repo, file, branch)
        if (content) {
          results.push(`=== ${file} ===\n${content}`)
        }
      } catch {
        // File doesn't exist, continue
      }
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
        files.push(`${icon} ${item.path} (${item.size || 0} bytes)`)
      }
    }

    let structure = 'DIRECTORY STRUCTURE:\n'
    for (const [dir, items] of dirs) {
      structure += `\n${dir}/\n`
      for (const item of items) {
        structure += `  ${item}\n`
      }
    }
    structure += '\nFILES:\n'
    for (const file of files.slice(0, 100)) {
      structure += `  ${file}\n`
    }
    if (files.length > 100) {
      structure += `  ... and ${files.length - 100} more files\n`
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

  private buildRepoInfo(
    repo: any,
    languages: Record<string, number>,
    topics: string[],
    license: string | null
  ): string {
    return `
Repository: ${repo.fullName}
Description: ${repo.description || 'No description'}
URL: ${repo.htmlUrl}
Language: ${repo.language || 'Not specified'}
Default Branch: ${repo.defaultBranch}
Private: ${repo.isPrivate ? 'Yes' : 'No'}
Fork: ${repo.isFork ? 'Yes' : 'No'}
Stars: ${repo.stargazersCount}
Forks: ${repo.forksCount}
Open Issues: ${repo.openIssuesCount}
Size: ${repo.size} KB
Topics: ${topics.join(', ') || 'None'}
License: ${license || 'None'}
Created: ${repo.createdAt}
Updated: ${repo.updatedAt}
Languages: ${Object.entries(languages).map(([lang, bytes]) => `${lang} (${bytes} bytes)`).join(', ')}
`
  }

  private detectFrameworks(tree: GitHubTreeItem[], keyFilesContent: string): string[] {
    const frameworks: string[] = []
    const paths = tree.map(t => t.path).join('\n')
    const content = paths + '\n' + keyFilesContent

    const detectors: Array<{ name: string; patterns: string[] }> = [
      { name: 'Next.js', patterns: ['next.config', 'next.js', '"next":', "'next':"] },
      { name: 'React', patterns: ['react', 'jsx', 'tsx', '"react":', "'react':"] },
      { name: 'Vue', patterns: ['vue.config', '.vue', '"vue":', "'vue':"] },
      { name: 'Svelte', patterns: ['svelte.config', '.svelte', '"svelte":', "'svelte':"] },
      { name: 'Express', patterns: ['express', '"express":', "'express':"] },
      { name: 'Fastify', patterns: ['fastify', '"fastify":', "'fastify':"] },
      { name: 'NestJS', patterns: ['@nestjs', 'nest-cli', '"@nestjs/'] },
      { name: 'Django', patterns: ['django', 'manage.py', 'settings.py'] },
      { name: 'FastAPI', patterns: ['fastapi', '"fastapi":', "'fastapi':"] },
      { name: 'Spring Boot', patterns: ['spring-boot', 'SpringApplication', '@SpringBootApplication'] },
      { name: 'Rails', patterns: ['rails', 'Gemfile', 'application.rb'] },
      { name: 'Laravel', patterns: ['laravel', 'artisan', 'composer.json'] },
      { name: 'Tailwind CSS', patterns: ['tailwind.config', 'tailwindcss', '"tailwindcss":'] },
      { name: 'TypeScript', patterns: ['tsconfig.json', '"typescript":', "'typescript':"] },
      { name: 'ESLint', patterns: ['eslint.config', '.eslintrc', '"eslint":'] },
      { name: 'Prettier', patterns: ['prettier.config', '.prettierrc', '"prettier":'] },
      { name: 'Jest', patterns: ['jest.config', '"jest":', "'jest':"] },
      { name: 'Vitest', patterns: ['vitest.config', '"vitest":', "'vitest':"] },
      { name: 'Playwright', patterns: ['playwright.config', '"@playwright/'] },
      { name: 'Cypress', patterns: ['cypress.config', 'cypress/', '"cypress":'] },
      { name: 'Storybook', patterns: ['.storybook/', 'storybook', '"@storybook/'] },
      { name: 'Docker', patterns: ['Dockerfile', 'docker-compose', '.dockerignore'] },
      { name: 'Kubernetes', patterns: ['k8s/', 'kubernetes/', 'helm/', 'Chart.yaml'] },
      { name: 'Terraform', patterns: ['.tf', 'terraform/', 'main.tf'] },
      { name: 'GitHub Actions', patterns: ['.github/workflows/', '.github/actions/'] },
      { name: 'Prisma', patterns: ['prisma/schema.prisma', '"@prisma/client"'] },
      { name: 'tRPC', patterns: ['trpc', '@trpc/', 'createTRPC'] },
      { name: 'GraphQL', patterns: ['graphql', 'apollo', 'schema.graphql'] },
      { name: 'WebSocket', patterns: ['socket.io', 'ws', 'websocket'] },
    ]

    for (const detector of detectors) {
      if (detector.patterns.some(p => content.toLowerCase().includes(p.toLowerCase()))) {
        frameworks.push(detector.name)
      }
    }

    return frameworks
  }

  private async getDependencies(
    github: any,
    owner: string,
    repo: string,
    branch: string
  ): Promise<Array<{ name: string; version: string; type: 'prod' | 'dev' }>> {
    const deps: Array<{ name: string; version: string; type: 'prod' | 'dev' }> = []

    const packageFiles = ['package.json', 'pyproject.toml', 'requirements.txt', 'Cargo.toml', 'go.mod', 'pom.xml']

    for (const file of packageFiles) {
      try {
        const content = await github.getFileContent(owner, repo, file, branch)
        if (content) {
          const parsed = this.parseDependencies(file, content)
          deps.push(...parsed)
        }
      } catch {
        // File doesn't exist
      }
    }

    return deps.slice(0, 50)
  }

  private parseDependencies(
    filename: string,
    content: string
  ): Array<{ name: string; version: string; type: 'prod' | 'dev' }> {
    const deps: Array<{ name: string; version: string; type: 'prod' | 'dev' }> = []

    try {
      if (filename === 'package.json') {
        const pkg = JSON.parse(content)
        for (const [name, version] of Object.entries(pkg.dependencies || {})) {
          deps.push({ name, version: version as string, type: 'prod' })
        }
        for (const [name, version] of Object.entries(pkg.devDependencies || {})) {
          deps.push({ name, version: version as string, type: 'dev' })
        }
      } else if (filename === 'requirements.txt') {
        for (const line of content.split('\n')) {
          const match = line.match(/^([a-zA-Z0-9_-]+)[=<>!~]+(.+)$/)
          if (match) {
            deps.push({ name: match[1], version: match[2], type: 'prod' })
          }
        }
      } else if (filename === 'pyproject.toml') {
        const depMatch = content.match(/dependencies\s*=\s*\[([\s\S]*?)\]/)
        if (depMatch) {
          for (const line of depMatch[1].split('\n')) {
            const match = line.match(/["']([a-zA-Z0-9_-]+)[=<>!~]+([^"']+)["']/)
            if (match) {
              deps.push({ name: match[1], version: match[2], type: 'prod' })
            }
          }
        }
      } else if (filename === 'Cargo.toml') {
        const depMatch = content.match(/\[dependencies\]([\s\S]*?)(?:\n\[|\z)/)
        if (depMatch) {
          for (const line of depMatch[1].split('\n')) {
            const match = line.match(/^(\w+)\s*=\s*["']([^"']+)["']/)
            if (match) {
              deps.push({ name: match[1], version: match[2], type: 'prod' })
            }
          }
        }
      } else if (filename === 'go.mod') {
        const depMatch = content.match(/require\s*\(([\s\S]*?)\)/)
        if (depMatch) {
          for (const line of depMatch[1].split('\n')) {
            const match = line.match(/^(\S+)\s+(\S+)/)
            if (match) {
              deps.push({ name: match[1], version: match[2], type: 'prod' })
            }
          }
        }
      }
    } catch {
      // Ignore parse errors
    }

    return deps
  }

  private async updateAnalysisStatus(
    repositoryId: string,
    userId: string,
    status: AnalysisStatus,
    errorMessage?: string
  ) {
    await prisma.analysis.updateMany({
      where: { repositoryId, userId, status: { in: [AnalysisStatus.PENDING, AnalysisStatus.IN_PROGRESS] } },
      data: {
        status,
        errorMessage,
        startedAt: status === AnalysisStatus.IN_PROGRESS ? new Date() : undefined,
        completedAt: status === AnalysisStatus.COMPLETED || status === AnalysisStatus.FAILED ? new Date() : undefined,
      },
    })
  }

  private async saveAnalysis(
    repositoryId: string,
    userId: string,
    analysis: RepositoryAnalysis,
    tokensUsed: number,
    modelUsed: string
  ) {
    await prisma.analysis.create({
      data: {
        repositoryId,
        userId,
        status: AnalysisStatus.COMPLETED,
        healthScore: analysis.healthScore.overall,
        architecture: analysis.architecture,
        readability: analysis.readability,
        maintainability: analysis.maintainability,
        documentation: analysis.documentation,
        security: analysis.security,
        summary: analysis.summary,
        strengths: analysis.strengths,
        issues: analysis.issues,
        suggestions: analysis.suggestions,
        refactoring: analysis.refactoring,
        metrics: analysis.metrics,
        tokensUsed,
        modelUsed,
        completedAt: new Date(),
      },
    })
  }

  private async updateRepositoryLastAnalyzed(repositoryId: string) {
    await prisma.repository.update({
      where: { id: repositoryId },
      data: { lastAnalyzedAt: new Date() },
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

export const analysisService = new RepositoryAnalysisService()
export default analysisService