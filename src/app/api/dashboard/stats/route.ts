import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { AnalysisStatus } from '@/types'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id

    const [
      totalRepositories,
      totalAnalyses,
      totalReviews,
      totalDocuments,
      recentAnalyses,
      recentReviews,
      recentDocuments,
      usageStats,
      repositoriesByLanguage,
      analysesByStatus,
    ] = await Promise.all([
      prisma.repository.count({ where: { userId } }),
      prisma.analysis.count({ where: { userId } }),
      prisma.pullRequestReview.count({ where: { userId } }),
      prisma.generatedDocumentation.count({ where: { userId } }),
      prisma.analysis.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { repository: { select: { name: true, htmlUrl: true } } },
      }),
      prisma.pullRequestReview.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { repository: { select: { name: true, htmlUrl: true } } },
      }),
      prisma.generatedDocumentation.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { repository: { select: { name: true, htmlUrl: true } } },
      }),
      prisma.usageStat.findMany({
        where: { userId },
        orderBy: { date: 'desc' },
        take: 30,
      }),
      prisma.repository.groupBy({
        by: ['language'],
        where: { userId, language: { not: null } },
        _count: true,
      }),
      prisma.analysis.groupBy({
        by: ['status'],
        where: { userId },
        _count: true,
      }),
    ])

    const totalTokensUsed = usageStats.reduce((sum, stat) => sum + stat.tokensUsed, 0)
    const analysesThisMonth = usageStats
      .filter(stat => stat.date >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
      .reduce((sum, stat) => sum + stat.analysesCount, 0)
    const reviewsThisMonth = usageStats
      .filter(stat => stat.date >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
      .reduce((sum, stat) => sum + stat.reviewsCount, 0)
    const documentsThisMonth = usageStats
      .filter(stat => stat.date >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
      .reduce((sum, stat) => sum + stat.docsCount, 0)

    const completedAnalyses = await prisma.analysis.findMany({
      where: { userId, status: AnalysisStatus.COMPLETED, healthScore: { not: null } },
      select: { healthScore: true },
    })
    const averageHealthScore = completedAnalyses.length > 0
      ? Math.round(completedAnalyses.reduce((sum, a) => sum + (a.healthScore || 0), 0) / completedAnalyses.length)
      : 0

    const recentActivity = [
      ...recentAnalyses.map(a => ({
        id: a.id,
        type: 'analysis' as const,
        title: `Analyzed ${a.repository.name}`,
        description: a.summary?.substring(0, 100) || 'Repository analysis completed',
        repositoryName: a.repository.name,
        repositoryUrl: a.repository.htmlUrl,
        timestamp: a.createdAt,
      })),
      ...recentReviews.map(r => ({
        id: r.id,
        type: 'review' as const,
        title: `Reviewed PR #${r.prNumber}: ${r.prTitle}`,
        description: r.executiveSummary?.substring(0, 100) || 'Pull request review completed',
        repositoryName: r.repository.name,
        repositoryUrl: r.repository.htmlUrl,
        timestamp: r.createdAt,
      })),
      ...recentDocuments.map(d => ({
        id: d.id,
        type: 'document' as const,
        title: `Generated ${d.type}: ${d.title}`,
        description: d.content.substring(0, 100),
        repositoryName: d.repository.name,
        repositoryUrl: d.repository.htmlUrl,
        timestamp: d.createdAt,
      })),
    ].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, 10)

    return NextResponse.json({
      totalRepositories,
      totalAnalyses,
      totalReviews,
      totalDocuments,
      totalTokensUsed,
      analysesThisMonth,
      reviewsThisMonth,
      documentsThisMonth,
      averageHealthScore,
      repositoriesByLanguage: Object.fromEntries(
        repositoriesByLanguage.map(r => [r.language!, r._count])
      ),
      analysesByStatus: Object.fromEntries(
        analysesByStatus.map(a => [a.status, a._count])
      ),
      recentActivity,
      usageStats: usageStats.map(s => ({
        date: s.date,
        tokensUsed: s.tokensUsed,
        requestsCount: s.requestsCount,
        analysesCount: s.analysesCount,
        reviewsCount: s.reviewsCount,
        docsCount: s.docsCount,
      })),
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 })
  }
}