'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Brain, GitPullRequest, FileText, Search, Sparkles, Zap, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const actions = [
  {
    title: 'Analyze Repository',
    description: 'Get AI-powered health score and insights for your codebase',
    icon: Brain,
    color: 'bg-purple-500',
    href: '/analyze',
    badge: 'New',
  },
  {
    title: 'Review Pull Request',
    description: 'Deep AI review of PR changes with risk assessment',
    icon: GitPullRequest,
    color: 'bg-green-500',
    href: '/reviews/new',
    badge: 'Popular',
  },
  {
    title: 'Generate Documentation',
    description: 'Auto-generate README, API docs, and more from code',
    icon: FileText,
    color: 'bg-blue-500',
    href: '/docs/generate',
    badge: 'Beta',
  },
  {
    title: 'Browse Repositories',
    description: 'Connect and manage your GitHub repositories',
    icon: Search,
    color: 'bg-orange-500',
    href: '/repositories',
  },
]

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        {actions.map((action, index) => (
          <motion.div
            key={action.title}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.08 }}
            className="group relative p-4 rounded-xl border border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all"
          >
            <div className="flex items-start gap-4">
              <div className={cn('flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center', action.color)}>
                <action.icon className="w-5 h-5 text-white" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium group-hover:text-primary transition-colors">
                    {action.title}
                    {action.badge && (
                      <span className="ml-2 px-1.5 py-0.5 text-[10px] font-medium rounded bg-primary/10 text-primary">
                        {action.badge}
                      </span>
                    )}
                  </h4>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity text-primary">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{action.description}</p>
              </div>
            </div>
            
            <a href={action.href} className="absolute inset-0" aria-label={action.title} />
          </motion.div>
        ))}
        
        <Button variant="outline" className="w-full mt-2 gap-2" asChild>
          <a href="/analyze">
            <Sparkles className="w-4 h-4" />
            <Zap className="w-4 h-4" />
            <span>Try AI Analysis Demo</span>
          </a>
        </Button>
      </CardContent>
    </Card>
  )
}