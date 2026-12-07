'use client'

import { Suspense } from 'react'
import { DocsContent } from '@/features/docs/DocsContent'
import { DocsSkeleton } from '@/features/docs/DocsSkeleton'

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<DocsSkeleton />}>
        <DocsContent />
      </Suspense>
    </div>
  )
}