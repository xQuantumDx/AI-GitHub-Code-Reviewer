import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { githubService } from '@/services/github'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.githubAccessToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const repositories = await githubService.getUserRepositories(
      session.user.githubAccessToken
    )

    const savedRepos = await prisma.repository.findMany({
      where: { userId: session.user.id },
      select: { githubId: true, lastAnalyzedAt: true },
    })

    const savedRepoMap = new Map(savedRepos.map(r => [r.githubId, r]))

    const reposWithStatus = repositories.map(repo => ({
      ...repo,
      isConnected: savedRepoMap.has(repo.id),
      lastAnalyzedAt: savedRepoMap.get(repo.id)?.lastAnalyzedAt || null,
    }))

    return NextResponse.json({ repositories: reposWithStatus })
  } catch (error) {
    console.error('Error fetching repositories:', error)
    return NextResponse.json({ error: 'Failed to fetch repositories' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.githubAccessToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { githubId } = await request.json()

    const github = new (await import('@/services/github')).GitHubService(session.user.githubAccessToken)
    const repo = await github.getRepositoryById(githubId)

    const existingRepo = await prisma.repository.findUnique({
      where: { githubId: repo.id },
    })

    if (existingRepo) {
      if (existingRepo.userId !== session.user.id) {
        return NextResponse.json({ error: 'Repository already connected to another account' }, { status: 400 })
      }
      return NextResponse.json({ repository: existingRepo })
    }

    const newRepo = await prisma.repository.create({
      data: {
        userId: session.user.id,
        githubId: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        url: repo.url,
        htmlUrl: repo.html_url,
        cloneUrl: repo.clone_url,
        sshUrl: repo.ssh_url,
        homepage: repo.homepage,
        language: repo.language,
        defaultBranch: repo.default_branch,
        isPrivate: repo.private,
        isFork: repo.fork,
        stargazersCount: repo.stargazers_count,
        forksCount: repo.forks_count,
        openIssuesCount: repo.open_issues_count,
        size: repo.size,
        topics: repo.topics,
        license: repo.license?.spdx_id,
      },
    })

    return NextResponse.json({ repository: newRepo })
  } catch (error) {
    console.error('Error connecting repository:', error)
    return NextResponse.json({ error: 'Failed to connect repository' }, { status: 500 })
  }
}