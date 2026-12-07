'use client'

import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { DashboardHeader } from './DashboardHeader'
import { StatsGrid } from './StatsGrid'
import { RecentActivity } from './RecentActivity'
import { RepositoriesList } from './RepositoriesList'
import { QuickActions } from './QuickActions'
import { UsageChart } from './UsageChart'

export function DashboardContent() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/stats')
      if (!res.ok) throw new Error('Failed to fetch stats')
      return res.json()
    },
  })

  if (isLoading) return null

  return (
    <div className="flex min-h-screen">
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-border">
        <DashboardSidebar />
      </aside>
      
      <main className="flex-1 flex flex-col min-w-0">
        <DashboardHeader />
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <StatsGrid stats={stats} />
            
            <div className="grid gap-6 lg:grid-cols-2">
              <QuickActions />
              <UsageChart stats={stats} />
            </div>
            
            <div className="grid gap-6 lg:grid-cols-3">
              <RecentActivity stats={stats} />
              <RepositoriesList />
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}

function DashboardSidebar() {
  return (
    <div className="flex h-full flex-col border-r border-border bg-card">
      <div className="flex h-16 items-center justify-between px-6 border-b border-border">
        <h1 className="text-xl font-bold gradient-text">Quantum</h1>
      </div>
      
      <nav className="flex-1 space-y-1 p-4">
        <SidebarLink href="/dashboard" active>Dashboard</SidebarLink>
        <SidebarLink href="/repositories">Repositories</SidebarLink>
        <SidebarLink href="/analyze">Analyze Repository</SidebarLink>
        <SidebarLink href="/reviews">PR Reviews</SidebarLink>
        <SidebarLink href="/docs">Documentation</SidebarLink>
        <SidebarLink href="/settings">Settings</SidebarLink>
      </nav>
      
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium">Pro Plan</p>
            <p className="text-xs text-muted-foreground">10,000 tokens/month</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function SidebarLink({ href, children, active }: { href: string; children: React.ReactNode; active?: boolean }) {
  return (
    <a
      href={href}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        active
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
      }`}
    >
      {children}
    </a>
  )
}