'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Github, Search, X, RefreshCw, Brain, GitPullRequest, FileText, CheckCircle, ExternalLink, Lock, Star, Fork, Tag } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { cn, formatNumber, formatRelativeTime } from '@/lib/utils'

interface Repository {
  id: number
  name: string
  full_name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  forks_count: number
  open_issues_count: number
  private: boolean
  fork: boolean
  topics: string[]
  isConnected: boolean
  lastAnalyzedAt: string | null
}

export function RepositoriesContent() {
  const { toast } = useToast()
  const [repos, setRepos] = useState<Repository[]>([])
  const [connectedRepos, setConnectedRepos] = useState<Repository[]>([])
  const [availableRepos, setAvailableRepos] = useState<Repository[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'connected' | 'available'>('connected')
  const [isLoading, setIsLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchRepos = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/repositories')
      if (res.ok) {
        const data = await res.json()
        const allRepos = data.repositories as Repository[]
        setRepos(allRepos)
        setConnectedRepos(allRepos.filter(r => r.isConnected))
        setAvailableRepos(allRepos.filter(r => !r.isConnected))
      }
    } catch (error) {
      console.error('Failed to fetch repos:', error)
      toast({ title: 'Error', description: 'Failed to fetch repositories', variant: 'destructive' })
    } finally {
      setIsLoading(false)
      setRefreshing(false)
    }
  }

  const handleConnect = async (githubId: number) => {
    try {
      const res = await fetch('/api/repositories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ githubId }),
      })
      if (res.ok) {
        toast({ title: 'Connected!', description: 'Repository connected successfully' })
        fetchRepos()
      } else {
        const data = await res.json()
        toast({ title: 'Failed', description: data.error || 'Failed to connect repository', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to connect repository', variant: 'destructive' })
    }
  }

  const handleDisconnect = async (repoId: string) => {
    // Would need a DELETE endpoint
    toast({ title: 'Not implemented', description: 'Disconnect functionality coming soon', variant: 'destructive' })
  }

  const handleAnalyze = (repoId: string) => {
    window.location.href = `/analyze/${repoId}`
  }

  useEffect(() => {
    fetchRepos()
  }, [])

  const filteredConnected = connectedRepos.filter(r =>
    r.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredAvailable = availableRepos.filter(r =>
    r.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="flex min-h-screen">
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-border">
        <DashboardSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      </aside>
      
      <main className="flex-1 flex flex-col min-w-0">
        <DashboardHeader />
        
        <div className="flex-1 overflow-y-auto p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-6xl mx-auto space-y-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">Repositories</h1>
                <p className="text-muted-foreground">Manage your connected GitHub repositories</p>
              </div>
              <Button
                variant="outline"
                onClick={() => { setRefreshing(true); fetchRepos() }}
                disabled={refreshing}
                className="gap-2"
              >
                <RefreshCw className={cn('w-4 h-4', refreshing && 'animate-spin')} />
                Refresh
              </Button>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search repositories..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList>
                <TabsTrigger value="connected">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Connected ({connectedRepos.length})
                </TabsTrigger>
                <TabsTrigger value="available">
                  <Github className="w-4 h-4 mr-2" />
                  Available ({availableRepos.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="connected" className="pt-4">
                {isLoading ? (
                  <ReposSkeleton />
                ) : filteredConnected.length === 0 ? (
                  <EmptyState
                    icon={CheckCircle}
                    title={searchQuery ? 'No matching repositories' : 'No connected repositories'}
                    description={searchQuery 
                      ? 'Try adjusting your search' 
                      : 'Connect repositories from the Available tab to analyze them with AI'}
                    action={{
                      label: searchQuery ? 'Clear search' : 'Browse available',
                      onClick: searchQuery ? () => setSearchQuery('') : () => setActiveTab('available')
                    }}
                  />
                ) : (
                  <RepoGrid repos={filteredConnected} onAnalyze={handleAnalyze} onDisconnect={handleDisconnect} />
                )}
              </TabsContent>

              <TabsContent value="available" className="pt-4">
                {isLoading ? (
                  <ReposSkeleton />
                ) : filteredAvailable.length === 0 ? (
                  <EmptyState
                    icon={Github}
                    title={searchQuery ? 'No matching repositories' : 'No available repositories'}
                    description={searchQuery 
                      ? 'Try adjusting your search' 
                      : 'All your GitHub repositories are already connected'}
                    action={{
                      label: searchQuery ? 'Clear search' : 'Refresh',
                      onClick: searchQuery ? () => setSearchQuery('') : () => { setRefreshing(true); fetchRepos() }
                    }}
                  />
                ) : (
                  <RepoGrid repos={filteredAvailable} onConnect={handleConnect} />
                )}
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </main>
    </div>
  )
}

function RepoGrid({ repos, onAnalyze, onDisconnect, onConnect }: { 
  repos: Repository[]
  onAnalyze?: (repoId: string) => void
  onDisconnect?: (repoId: string) => void
  onConnect?: (githubId: number) => void
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {repos.map((repo, index) => (
        <motion.div
          key={repo.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.03 }}
        >
          <RepoCard repo={repo} onAnalyze={onAnalyze} onDisconnect={onDisconnect} onConnect={onConnect} />
        </motion.div>
      ))}
    </div>
  )
}

function RepoCard({ repo, onAnalyze, onDisconnect, onConnect }: { 
  repo: Repository
  onAnalyze?: (repoId: string) => void
  onDisconnect?: (repoId: string) => void
  onConnect?: (githubId: number) => void
}) {
  const isConnected = repo.isConnected

  return (
    <Card className="h-full flex flex-col transition-all hover:shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Github className="w-5 h-5 text-primary" />
            </div>
            <div>
              <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-primary">
                {repo.full_name}
              </a>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                {repo.language && (
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    {repo.language}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  {formatNumber(repo.stargazers_count)}
                </span>
                <span className="flex items-center gap-1">
                  <Fork className="w-3 h-3" />
                  {formatNumber(repo.forks_count)}
                </span>
                {repo.private && <Lock className="w-3 h-3" />}
                {repo.fork && <Tag className="w-3 h-3" />}
              </div>
            </div>
          </div>
          {isConnected && (
            <Badge variant="outline" className="bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <CheckCircle className="w-3 h-3 mr-1" />
              Connected
            </Badge>
          )}
        </div>
        
        {repo.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{repo.description}</p>
        )}
        
        {repo.topics.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {repo.topics.slice(0, 4).map(topic => (
              <Badge key={topic} variant="secondary" className="text-[10px]">{topic}</Badge>
            ))}
            {repo.topics.length > 4 && (
              <Badge variant="secondary" className="text-[10px]">+{repo.topics.length - 4}</Badge>
            )}
          </div>
        )}
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col justify-end pt-0">
        <div className="flex items-center gap-2">
          {isConnected ? (
            <>
              {repo.lastAnalyzedAt && (
                <Badge variant="secondary" className="flex-1 justify-center gap-1">
                  <Brain className="w-3 h-3" />
                  Analyzed {formatRelativeTime(repo.lastAnalyzedAt)}
                </Badge>
              )}
              <Button
                variant="outline"
                size="sm"
                className="flex-1 gap-1"
                onClick={() => onAnalyze?.(repo.id.toString())}
              >
                <Brain className="w-3 h-3" />
                Analyze
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDisconnect?.(repo.id.toString())}
              >
                <X className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              className="w-full gap-1"
              onClick={() => onConnect?.(repo.id)}
            >
              <CheckCircle className="w-3 h-3" />
              Connect
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function EmptyState({ icon: Icon, title, description, action }: { 
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  action?: { label: string; onClick: () => void }
}) {
  return (
    <Card className="text-center py-16">
      <CardContent>
        <Icon className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
        <h3 className="text-xl font-medium mb-2">{title}</h3>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">{description}</p>
        {action && (
          <Button variant="outline" onClick={action.action.onClick} className="gap-2">
            {action.icon && <action.icon className="w-4 h-4" />}
            {action.label}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

function ReposSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
        <Card key={i} className="animate-pulse">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted" />
              <div className="flex-1">
                <div className="h-5 w-48 bg-muted rounded" />
                <div className="h-4 w-32 bg-muted rounded mt-2" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-4 w-full bg-muted rounded mb-2" />
            <div className="h-4 w-3/4 bg-muted rounded" />
            <div className="flex gap-2 mt-4">
              <div className="h-8 w-20 bg-muted rounded flex-1" />
              <div className="h-8 w-20 bg-muted rounded flex-1" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function DashboardSidebar({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (tab: string) => void }) {
  return (
    <div className="flex h-full flex-col border-r border-border bg-card">
      <div className="flex h-16 items-center justify-between px-6 border-b border-border">
        <h1 className="text-xl font-bold gradient-text">Quantum</h1>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        <SidebarLink href="/dashboard">Dashboard</SidebarLink>
        <SidebarLink href="/repositories" active>Repositories</SidebarLink>
        <SidebarLink href="/analyze">Analyze</SidebarLink>
        <SidebarLink href="/reviews">PR Reviews</SidebarLink>
        <SidebarLink href="/docs">Documentation</SidebarLink>
        <SidebarLink href="/settings">Settings</SidebarLink>
      </nav>
    </div>
  )
}

function SidebarLink({ href, children, active }: { href: string; children: React.ReactNode; active?: boolean }) {
  return (
    <a
      href={href}
      className={cn(
        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
        active
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
      )}
    >
      {children}
    </a>
  )
}

function DashboardHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur h-16">
      <div className="h-full" />
    </header>
  )
}