'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FormatRelativeTime } from '@/components/ui/format-relative-time'
import { GitPullRequest, FileText, Brain, Search, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RecentActivityProps {
  stats: {
    recentActivity: Array<{
      id: string
      type: 'analysis' | 'review' | 'document' | 'repository'
      title: string
      description: string
      repositoryName?: string
      repositoryUrl?: string
      timestamp: string
      metadata?: Record<string, unknown>
    }>
  } | null
}

const activityIcons = {
  analysis: Brain,
  review: GitPullRequest,
  document: FileText,
  repository: Search,
}

const activityColors = {
  analysis: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  review: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  document: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  repository: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
}

export function RecentActivity({ stats }: RecentActivityProps) {
  const activities = stats?.recentActivity || []

  return (
    <Card className="lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg">Recent Activity</CardTitle>
        <a href="/activity" className="text-sm text-primary hover:underline">View all</a>
      </CardHeader>
      <CardContent className="pt-0">
        {activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Clock className="w-12 h-12 text-muted-foreground/50 mb-3" />
            <h3 className="text-lg font-medium">No activity yet</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Connect a repository and start analyzing to see activity here
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {activities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent transition-colors"
              >
                <div className={cn('flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center', activityColors[activity.type])}>
                  <activityIcons[activity.type] className="w-4 h-4" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{activity.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{activity.description}</p>
                  
                  {activity.repositoryName && (
                    <div className="flex items-center gap-2 mt-2">
                      <a
                        href={activity.repositoryUrl}
                        className="text-xs text-primary hover:underline flex items-center gap-1"
                      >
                        <GitPullRequest className="w-3 h-3" />
                        {activity.repositoryName}
                      </a>
                      <FormatRelativeTime date={activity.timestamp} className="text-xs text-muted-foreground" />
                    </div>
                  )}
                </div>
                
                <Badge variant="outline" className="text-xs">
                  {activity.type.charAt(0).toUpperCase() + activity.type.slice(1)}
                </Badge>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}