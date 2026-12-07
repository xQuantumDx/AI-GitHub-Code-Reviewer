import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { reviewService } from '@/services/reviews'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.githubAccessToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { repositoryId, prNumber } = await request.json()

    if (!repositoryId || !prNumber) {
      return NextResponse.json({ error: 'Repository ID and PR number are required' }, { status: 400 })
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

    const review = await reviewService.reviewPR({
      repositoryId,
      userId: session.user.id,
      accessToken: session.user.githubAccessToken,
      prNumber,
    })

    return NextResponse.json({ review })
  } catch (error) {
    console.error('Error reviewing PR:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to review PR' },
      { status: 500 }
    )
  }
}