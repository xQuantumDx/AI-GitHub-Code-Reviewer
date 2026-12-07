'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Repositories, GitPullRequest, FileText, Brain, TrendingUp, Target } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatsGridProps {
  stats: {
    totalRepositories: number
    totalAnalyses: number
    totalReviews: number
    totalDocuments: number
    totalTokensUsed: number
    analysesThisMonth: number
    reviewsThisMonth: number
    documentsThisMonth: number
    averageHealthScore: number
  } | null
}

const statCards = [
  {
    key: 'totalRepositories',
    label: 'Repositories',
    icon: Repositories,
    color: 'bg-blue-500',
    trend: '+12%',
    trendLabel: 'this month',
  },
  {
    key: 'totalAnalyses',
    label: 'Analyses',
    icon: Brain,
    color: 'bg-purple-500',
    trend: '+8%',
    trendLabel: 'this month',
  },
  {
    key: 'totalReviews',
    label: 'PR Reviews',
    icon: GitPullRequest,
    color: 'bg-green-500',
    trend: '+15%',
    trendLabel: 'this month',
  },
  {
    key: 'totalDocuments',
    label: 'Documents',
    icon: FileText,
    color: 'bg-orange-500',
    trend: '+5%',
    trendLabel: 'this month',
  },
  {
    key: 'averageHealthScore',
    label: 'Avg Health Score',
    icon: Target,
    color: 'bg-indigo-500',
    trend: '+3 pts',
    trendLabel: 'vs last month',
    format: (val: number) => `${val}/100`,
  },
  {
    key: 'totalTokensUsed',
    label: 'Tokens Used',
    icon: TrendingUp,
    color: 'bg-red-500',
    trend: 'this month',
    trendLabel: '',
    format: (val: number) => val > 1000000 ? `${(val / 1000000).toFixed(1)}M` : val > 1000 ? `${(val / 1000).toFixed(1)}K` : val.toString(),
  },
]

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {statCards.map((stat, index) => (
        <motion.div
          key={stat.key}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: index * 0.05 }}
        >
          <StatCard
            value={stats ? stats[stat.key as keyof typeof stats] as number : 0}
            {...stat}
          />
        </motion.div>
      ))}
    </div>
  )
}

interface StatCardProps {
  value: number
  label: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  trend?: string
  trendLabel?: string
  format?: (val: number) => string
}

function StatCard({ value, label, icon: Icon, color, trend, trendLabel, format }: StatCardProps) {
  const displayValue = format ? format(value) : value.toLocaleString()

  return (
    <Card className="relative overflow-hidden transition-all hover:shadow-lg">
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-transparent via-primary/5 to-primary/10 rounded-full blur-xl" />
      
      <CardContent className="relative p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold tracking-tight">{displayValue}</p>
          </div>
          
          <div className={cn('p-2 rounded-lg', color)}>
            <Icon className="w-5 h-5 text-white" />
          </div>
        </div>

        {trend && (
          <div className="mt-3 flex items-center gap-1">
            <span className="text-xs font-medium text-green-600 dark:text-green-400">{trend}</span>
            {trendLabel && (
              <span className="text-xs text-muted-foreground">{trendLabel}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}