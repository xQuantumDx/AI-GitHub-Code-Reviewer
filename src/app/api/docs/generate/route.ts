import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { docsService } from '@/services/docs'
import { NextResponse } from 'next/server'
import { DocumentType } from '@/types'

export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.githubAccessToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { repositoryId, types, branch } = await request.json()

    if (!repositoryId || !types || !Array.isArray(types) || types.length === 0) {
      return NextResponse.json({ error: 'Repository ID and document types are required' }, { status: 400 })
    }

    const validTypes: DocumentType[] = ['README', 'API_DOCS', 'CONTRIBUTING', 'CHANGELOG', 'ARCHITECTURE']
    const invalidTypes = types.filter((t: string) => !validTypes.includes(t as DocumentType))
    if (invalidTypes.length > 0) {
      return NextResponse.json({ error: `Invalid document types: ${invalidTypes.join(', ')}` }, { status: 400 })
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

    const documents = await docsService.generate({
      repositoryId,
      userId: session.user.id,
      accessToken: session.user.githubAccessToken,
      types: types as DocumentType[],
      branch,
    })

    return NextResponse.json({ documents })
  } catch (error) {
    console.error('Error generating documentation:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate documentation' },
      { status: 500 }
    )
  }
}