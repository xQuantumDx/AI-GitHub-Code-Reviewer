'use client'

import { Suspense } from 'react'
import { AnalyzeContent } from '@/features/analyze/AnalyzeContent'
import { AnalyzeSkeleton } from '@/features/analyze/AnalyzeSkeleton'

export default function AnalyzePage() {
  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<AnalyzeSkeleton />}>
        <AnalyzeContent />
      </Suspense>
    </div>
  )
}