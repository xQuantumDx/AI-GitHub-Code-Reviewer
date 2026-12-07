'use client'

import { Suspense } from 'react'
import { AnalyzeRepoContent } from '@/features/analyze/AnalyzeRepoContent'
import { AnalyzeSkeleton } from '@/features/analyze/AnalyzeSkeleton'

export default function AnalyzeRepoPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<AnalyzeSkeleton />}>
        <AnalyzeRepoContent params={params} />
      </Suspense>
    </div>
  )
}