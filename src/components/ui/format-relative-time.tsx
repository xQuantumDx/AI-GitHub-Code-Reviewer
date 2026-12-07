'use client'

import { formatRelativeTime } from '@/lib/utils'

interface FormatRelativeTimeProps {
  date: string | Date
  className?: string
}

export function FormatRelativeTime({ date, className }: FormatRelativeTimeProps) {
  return <time className={className} dateTime={new Date(date).toISOString()}>{formatRelativeTime(date)}</time>
}