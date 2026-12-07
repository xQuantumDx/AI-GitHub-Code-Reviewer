'use client'

import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Github, ExternalLink, Brain, FileText, GitPullRequest, Plus, RefreshCw } from 'lucide-react'
import { cn, formatNumber } from '@/lib/utils'
import { GitHubRepository } from '@/types'

interface RepoWithStatus extends GitHubRepository {
  isConnected: boolean
  lastAnalyzedAt: string | null
}

export function RepositoriesList() {
  const { data, isLoading } = useQuery({
    queryKey: ['user-repositories'],
    queryFn: async () => {
      const res = await fetch('/api/repositories')
      if (!res.ok) throw new Error('Failed to fetch repositories')
      return res.json()
    },
  })

  const repositories = data?.repositories as RepoWithStatus[] || []
  const connectedRepos = repositories.filter(r => r.isConnected)
  const availableRepos = repositories.filter(r => !r.isConnected)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg">Repositories</CardTitle>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {connectedRepos.length} connected
          </span>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 animate-pulse bg-muted rounded-lg" />
            ))}
          </div>
        ) : connectedRepos.length === 0 && availableRepos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Github className="w-12 h-12 text-muted-foreground/50 mb-3" />
            <h3 className="text-lg font-medium">No repositories found</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              Connect your GitHub account to see repositories
            </p>
            <Button asChild>
              <a href="/repositories">
                <Plus className="w-4 h-4 mr-2" />
                Browse Repositories
              </a>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {connectedRepos.slice(0, 5).map((repo, index) => (
              <motion.div
                key={repo.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Github className="w-5 h-5 text-primary" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <a
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-sm hover:text-primary truncate flex-1"
                    >
                      {repo.fullName}
                    </a>
                    <a
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                    {repo.language && (
                      <span className="flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: `hsl(var(--primary))` }}
                        />
                        {repo.language}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <GitPullRequest className="w-3 h-3" />
                      {formatNumber(repo.stargazersCount)}
                    </span>
                    {repo.lastAnalyzedAt && (
                      <span className="flex items-center gap-1 text-primary">
                        <Brain className="w-3 h-3" />
                        Analyzed
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-1">
                  {repo.lastAnalyzedAt ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      asChild
                      className="h-8 w-8"
                    >
                      <a href={`/analyze/${repo.id}`}>
                        <Brain className="w-4 h-4" />
                      </a>
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                      className="gap-1"
                    >
                      <a href={`/analyze/${repo.id}`}>
                        <Brain className="w-3 h-3" />
                        Analyze
                      </a>
                    </Button>
                  )}
                </div>
              </motion.div>
            ))}

            {connectedRepos.length > 5 && (
              <Button variant="ghost" className="w-full justify-center text-sm" asChild>
                <a href="/repositories">View all {connectedRepos.length} repositories</a>
              </Button>
            )}

            {availableRepos.length > 0 && connectedRepos.length > 0 && (
              <>
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase text-muted-foreground">
                    <span className="bg-card px-2">Available to Connect</span>
                  </div>
                </div>
                {availableRepos.slice(0, 3).map((repo, index) => (
                  <motion.div
                    key={repo.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.2 + index * 0.05 }}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors"
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <Github className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <a
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-sm hover:text-primary truncate"
                      >
                        {repo.fullName}
                      </a>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                        {repo.language && <span>{repo.language}</span>}
                        <span>{formatNumber(repo.stargazersCount)} stars</span>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                    >
                      <a href={`/api/repositories?githubId=${repo.githubId}`} onClick={e => { e.preventDefault(); connectRepo(repo.githubId) }}>
                        <Plus className="w-3 h-3 mr-1" />
                        Connect
                      </a>
                    </Button>
                  </motion.div>
                ))}
                {availableRepos.length > 3 && (
                  <Button variant="ghost" className="w-full justify-center text-sm" asChild>
                    <a href="/repositories">View all {availableRepos.length} available</a>
                  </Button>
                )}
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

async function connectRepo(githubId: number) {
  try {
    const res = await fetch('/api/repositories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ githubId }),
    })
    if (res.ok) {
      window.location.reload()
    }
  } catch (error) {
    console.error('Failed to connect repository:', error)
  }
}