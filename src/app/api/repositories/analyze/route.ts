import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { analysisService } from '@/services/analysis'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.githubAccessToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { repositoryId, branch } = await request.json()

    if (!repositoryId) {
      return NextResponse.json({ error: 'Repository ID is required' }, { status: 400 })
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

    const analysis = await analysisService.analyze({
      repositoryId,
      userId: session.user.id,
      accessToken: session.user.githubAccessToken,
      branch,
    })

    return NextResponse.json({ analysis })
  } catch (error) {
    console.error('Error analyzing repository:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to analyze repository' },
      { status: 500 }
    )
  }
}