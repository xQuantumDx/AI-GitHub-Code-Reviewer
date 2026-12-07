'use client'

import { Suspense } from 'react'
import { SettingsContent } from '@/features/settings/SettingsContent'
import { SettingsSkeleton } from '@/features/settings/SettingsSkeleton'

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </div>
  )
}