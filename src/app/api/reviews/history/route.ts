import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const reviews = await prisma.pullRequestReview.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        repository: {
          select: { name: true, htmlUrl: true },
        },
      },
    })

    return NextResponse.json({
      reviews: reviews.map(r => ({
        id: r.id,
        prNumber: r.prNumber,
        prTitle: r.prTitle,
        prUrl: r.prUrl,
        riskLevel: r.riskLevel,
        executiveSummary: r.executiveSummary,
        repositoryName: r.repository.name,
        repositoryUrl: r.repository.htmlUrl,
        createdAt: r.createdAt,
      })),
    })
  } catch (error) {
    console.error('Error fetching review history:', error)
    return NextResponse.json({ error: 'Failed to fetch review history' }, { status: 500 })
  }
}