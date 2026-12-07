import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { aiService } from '@/services/ai'
import { buildFileReviewPrompt, parseAIResponse } from '@/services/ai/prompts'
import { NextResponse } from 'next/server'
import { GitHubFile, FileAnalysis, Issue, Suggestion } from '@/types'

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.githubAccessToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { repositoryId, filePath, branch } = await request.json()

    if (!repositoryId || !filePath) {
      return NextResponse.json({ error: 'Repository ID and file path are required' }, { status: 400 })
    }

    const repository = await prisma.repository.findUnique({
      where: { id: repositoryId },
    })

    if (!repository) {
      return NextResponse.json({ error: 'Repository not found' }, { status: 404 })
    }

    if (repository.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const github = new (await import('@/services/github')).GitHubService(session.user.githubAccessToken)
    const { owner, repo: repoName } = parseRepoUrl(repository.htmlUrl)

    const content = await github.getFileContent(owner, repoName, filePath, branch)
    const language = detectLanguage(filePath)

    const prompt = buildFileReviewPrompt(filePath, content, language, `File from ${repository.fullName}`)

    const response = await aiService.complete({
      messages: [
        { role: 'system', content: (await import('@/services/ai/prompts')).SYSTEM_PROMPTS.fileReview },
        { role: 'user', content: prompt },
      ],
      temperature: 0.2,
      maxTokens: 8192,
    })

    const analysis = parseAIResponse<{
      summary: string
      complexity: number
      issues: Issue[]
      suggestions: Suggestion[]
      strengths: string[]
      metrics: { lines: number; functions: number; cyclomaticComplexity: number }
    }>(response.content)

    return NextResponse.json({ analysis: { ...analysis, filePath, language }, tokensUsed: response.usage.totalTokens })
  } catch (error) {
    console.error('Error reviewing file:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to review file' },
      { status: 500 }
    )
  }
}

function parseRepoUrl(url: string): { owner: string; repo: string } {
  const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/)
  if (!match) throw new Error('Invalid GitHub URL')
  return { owner: match[1], repo: match[2] }
}

function detectLanguage(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase()
  const languages: Record<string, string> = {
    ts: 'TypeScript', tsx: 'TypeScript', js: 'JavaScript', jsx: 'JavaScript',
    py: 'Python', rs: 'Rust', go: 'Go', java: 'Java', cs: 'C#',
    cpp: 'C++', cc: 'C++', cxx: 'C++', c: 'C', h: 'C', hpp: 'C++',
    rb: 'Ruby', php: 'PHP', swift: 'Swift', kt: 'Kotlin', kts: 'Kotlin',
    dart: 'Dart', scala: 'Scala', clj: 'Clojure', hs: 'Haskell',
    ml: 'OCaml', fs: 'F#', vb: 'Visual Basic', pl: 'Perl',
    sh: 'Shell', bash: 'Shell', zsh: 'Shell', fish: 'Shell',
    ps1: 'PowerShell', bat: 'Batch', cmd: 'Batch',
    sql: 'SQL', graphql: 'GraphQL', gql: 'GraphQL',
    html: 'HTML', htm: 'HTML', css: 'CSS', scss: 'SCSS', sass: 'Sass', less: 'Less',
    json: 'JSON', yaml: 'YAML', yml: 'YAML', toml: 'TOML', xml: 'XML',
    md: 'Markdown', mdx: 'MDX', txt: 'Text', rst: 'reStructuredText',
    dockerfile: 'Dockerfile', tf: 'Terraform', tfvars: 'Terraform',
  }
  return languages[ext || ''] || 'Text'
}