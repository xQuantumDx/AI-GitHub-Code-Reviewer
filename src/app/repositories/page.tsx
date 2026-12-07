'use client'

import { Suspense } from 'react'
import { RepositoriesContent } from '@/features/repositories/RepositoriesContent'
import { RepositoriesSkeleton } from '@/features/repositories/RepositoriesSkeleton'

export default function RepositoriesPage() {
  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<RepositoriesSkeleton />}>
        <RepositoriesContent />
      </Suspense>
    </div>
  )
}