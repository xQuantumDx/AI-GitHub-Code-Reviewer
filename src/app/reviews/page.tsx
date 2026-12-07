'use client'

import { Suspense } from 'react'
import { ReviewsContent } from '@/features/reviews/ReviewsContent'
import { ReviewsSkeleton } from '@/features/reviews/ReviewsSkeleton'

export default function ReviewsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<ReviewsSkeleton />}>
        <ReviewsContent />
      </Suspense>
    </div>
  )
}