'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Github, GitPullRequest, Search, X, Loader2, Sparkles, AlertTriangle, AlertOctagon, CheckCircle, FileText, Clock } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { PRReviewResult, RiskLevel, Issue, Suggestion } from '@/types'
import { cn, formatRelativeTime, getRiskColor, getRiskIcon } from '@/lib/utils'

interface PastReview {
  id: string
  prNumber: number
  prTitle: string
  prUrl: string
  riskLevel: RiskLevel
  executiveSummary: string
  repositoryName: string
  repositoryUrl: string
  createdAt: string
}

export function ReviewsContent() {
  const { toast } = useToast()
  const [url, setUrl] = useState('')
  const [review, setReview] = useState<PRReviewResult | null>(null)
  const [pastReviews, setPastReviews] = useState<PastReview[]>([])
  const [isReviewing, setIsReviewing] = useState(false)
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new')

  const fetchPastReviews = async () => {
    try {
      const res = await fetch('/api/reviews/history')
      if (res.ok) {
        const data = await res.json()
        setPastReviews(data.reviews)
      }
    } catch (error) {
      console.error('Failed to fetch past reviews:', error)
    }
  }

  const handleReview = async () => {
    if (!url.trim()) return
    const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)\/pull\/(\d+)/)
    if (!match) {
      toast({ title: 'Invalid URL', description: 'Please enter a valid GitHub PR URL', variant: 'destructive' })
      return
    }
    
    const [, owner, repo, prNumber] = match
    setIsReviewing(true)
    try {
      const res = await fetch('/api/reviews/pr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner, repo, prNumber: parseInt(prNumber) }),
      })
      const data = await res.json()
      if (data.review) {
        setReview(data.review)
        setActiveTab('new')
        toast({ title: 'Review complete!', description: 'PR review finished successfully.' })
        fetchPastReviews()
      } else {
        toast({ title: 'Review failed', description: data.error || 'Unknown error', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to review PR', variant: 'destructive' })
    } finally {
      setIsReviewing(false)
    }
  }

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
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full">
                <TabsTrigger value="new" className="flex-1">
                  <GitPullRequest className="w-4 h-4 mr-2" />
                  New Review
                </TabsTrigger>
                <TabsTrigger value="history" className="flex-1">
                  <Clock className="w-4 h-4 mr-2" />
                  History
                </TabsTrigger>
              </TabsList>

              <TabsContent value="new" className="space-y-6">
                {/* Input Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <GitPullRequest className="w-6 h-6 text-primary" />
                      Pull Request Review
                    </CardTitle>
                    <p className="text-muted-foreground">
                      Enter a GitHub PR URL to get AI-powered code review with risk assessment, issues, and suggestions.
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="https://github.com/owner/repo/pull/123"
                        value={url}
                        onChange={e => setUrl(e.target.value)}
                        className="flex-1"
                        disabled={isReviewing}
                      />
                      <Button
                        onClick={handleReview}
                        disabled={isReviewing || !url.trim()}
                        size="lg"
                        className="gap-2"
                      >
                        {isReviewing ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Reviewing...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            Review PR
                          </>
                        )}
                      </Button>
                    </div>

                    {review && (
                      <PRReviewCard review={review} />
                    )}
                  </CardContent>
                </Card>

                {!review && !isReviewing && (
                  <Card className="text-center py-16">
                    <CardContent>
                      <GitPullRequest className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                      <h3 className="text-xl font-medium mb-2">Ready to review</h3>
                      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                        Paste a GitHub Pull Request URL above to get comprehensive AI-powered code review including risk assessment, issue detection, and improvement suggestions.
                      </p>
                      <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4" />Executive Summary</span>
                        <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4" />Risk Level Assessment</span>
                        <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4" />File-by-file Analysis</span>
                        <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4" />Improvement Suggestions</span>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="history" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Review History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {pastReviews.length === 0 ? (
                      <div className="text-center py-12">
                        <Clock className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
                        <h3 className="text-lg font-medium mb-1">No reviews yet</h3>
                        <p className="text-muted-foreground">Your PR review history will appear here</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {pastReviews.map((pastReview, index) => (
                          <motion.div
                            key={pastReview.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                            className="p-4 rounded-lg border border-border/50 hover:bg-accent/50 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <a href={pastReview.prUrl} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-primary">
                                    #{pastReview.prNumber}: {pastReview.prTitle}
                                  </a>
                                  <RiskBadge risk={pastReview.riskLevel} />
                                </div>
                                <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{pastReview.executiveSummary}</p>
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                  <a href={pastReview.repositoryUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary">
                                    <Github className="w-3 h-3 mr-1" />
                                    {pastReview.repositoryName}
                                  </a>
                                  <span>
                                    <Clock className="w-3 h-3 mr-1" />
                                    {formatRelativeTime(pastReview.createdAt)}
                                  </span>
                                </div>
                              </div>
                              <Button variant="ghost" size="icon" asChild>
                                <a href={`/reviews/${pastReview.id}`}>
                                  <FileText className="w-4 h-4" />
                                </a>
                              </Button>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </main>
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
        <SidebarLink href="/repositories">Repositories</SidebarLink>
        <SidebarLink href="/analyze">Analyze</SidebarLink>
        <SidebarLink href="/reviews" active>PR Reviews</SidebarLink>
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

function PRReviewCard({ review }: { review: PRReviewResult }) {
  const { executiveSummary, riskLevel, changedFiles, aiFeedback, suggestedImprovements, strengths, issues } = review

  return (
    <div className="space-y-6" role="region" aria-label="PR Review Results">
      {/* Executive Summary & Risk */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h4 className="font-medium mb-2">Executive Summary</h4>
              <p className="text-muted-foreground">{executiveSummary}</p>
            </div>
            <div className="text-center p-4 rounded-xl border border-border/50">
              <div className={cn('inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium', getRiskColor(riskLevel))}>
                {getRiskIcon(riskLevel) && <span>{getRiskIcon(riskLevel)}</span>}
                <span className="capitalize">{riskLevel.toLowerCase()} risk</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">Overall risk assessment</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Changed Files */}
      {changedFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Changed Files ({changedFiles.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {changedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border border-border/50">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-1 text-xs rounded bg-primary/10 text-primary font-mono">
                      {file.status.toUpperCase()}
                    </span>
                    <span className="font-mono text-sm">{file.filename}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="text-green-600 dark:text-green-400">+{file.additions}</span>
                    <span className="text-red-600 dark:text-red-400">-{file.deletions}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Feedback */}
      {aiFeedback.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              AI Feedback ({aiFeedback.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {aiFeedback.slice(0, 10).map((feedback, index) => (
                <div key={index} className="p-3 rounded-lg border border-border/50">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs capitalize">{feedback.type}</Badge>
                    <span className="font-mono text-sm">{feedback.file}{feedback.line ? `:${feedback.line}` : ''}</span>
                  </div>
                  <p className="text-sm">{feedback.message}</p>
                  {feedback.codeContext && (
                    <pre className="mt-1 p-2 rounded bg-muted/50 text-xs overflow-x-auto"><code>{feedback.codeContext}</code></pre>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Suggested Improvements */}
      {suggestedImprovements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Suggested Improvements ({suggestedImprovements.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {suggestedImprovements.map((suggestion, index) => (
                <SuggestionCard key={suggestion.id || index} suggestion={suggestion} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Issues */}
      {issues.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Issues Found ({issues.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {issues.map((issue, index) => (
                <IssueCard key={issue.id || index} issue={issue} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Strengths */}
      {strengths.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {strengths.map((strength, i) => (
                <Badge key={i} variant="outline" className="bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                  {strength}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function RiskBadge({ risk }: { risk: RiskLevel }) {
  return (
    <Badge className={cn('capitalize', getRiskColor(risk))}>
      {risk.toLowerCase()} risk
    </Badge>
  )
}

function SuggestionCard({ suggestion }: { suggestion: Suggestion }) {
  const impactColors = {
    high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  }

  return (
    <div className="p-3 rounded-lg border border-border/50">
      <div className="flex items-center justify-between gap-2 mb-1">
        <h5 className="font-medium text-sm">{suggestion.title}</h5>
        <Badge variant="outline" className={cn('text-xs', impactColors[suggestion.impact])}>
          {suggestion.impact} impact
        </Badge>
      </div>
      <p className="text-sm text-muted-foreground">{suggestion.description}</p>
      <p className="text-xs text-muted-foreground mt-1 font-mono">{suggestion.file}{suggestion.line ? `:${suggestion.line}` : ''}</p>
    </div>
  )
}

function IssueCard({ issue }: { issue: Issue }) {
  const severityColors = {
    critical: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800',
    high: 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800',
    low: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800',
    info: 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700',
  }

  return (
    <div className="p-3 rounded-lg border border-border/50">
      <div className="flex items-center gap-2 mb-1">
        <Badge className={cn('text-xs', severityColors[issue.severity])}>
          {issue.severity.toUpperCase()}
        </Badge>
        <Badge variant="outline" className="text-xs capitalize">{issue.type}</Badge>
        <span className="font-mono text-xs text-muted-foreground ml-auto">{issue.file}{issue.line ? `:${issue.line}` : ''}</span>
      </div>
      <p className="text-sm">{issue.message}</p>
      {issue.suggestion && (
        <p className="text-sm mt-1 p-2 rounded bg-muted">
          <strong>Suggestion:</strong> {issue.suggestion}
        </p>
      )}
    </div>
  )
}