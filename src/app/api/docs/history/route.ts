import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const documents = await prisma.generatedDocumentation.findMany({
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
      documents: documents.map(d => ({
        id: d.id,
        type: d.type,
        title: d.title,
        repositoryName: d.repository.name,
        repositoryUrl: d.repository.htmlUrl,
        createdAt: d.createdAt,
      })),
    })
  } catch (error) {
    console.error('Error fetching docs history:', error)
    return NextResponse.json({ error: 'Failed to fetch docs history' }, { status: 500 })
  }
}