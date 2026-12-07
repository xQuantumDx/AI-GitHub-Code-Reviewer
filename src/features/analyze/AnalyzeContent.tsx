'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Github, Brain, Search, X, ChevronRight, CheckCircle, AlertTriangle, AlertOctagon, Loader2, Sparkles } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { RepositoryAnalysis, RepositoryHealthScore, Issue, Suggestion, RefactoringOpportunity, CategoryAnalysis } from '@/types'
import { cn, formatNumber, getScoreColor, getScoreBg, getRiskColor, getRiskIcon } from '@/lib/utils'

interface ConnectedRepo {
  id: string
  name: string
  fullName: string
  htmlUrl: string
  language: string | null
  stargazersCount: number
  isPrivate: boolean
}

export function AnalyzeContent() {
  const { toast } = useToast()
  const [url, setUrl] = useState('')
  const [selectedRepo, setSelectedRepo] = useState<ConnectedRepo | null>(null)
  const [repos, setRepos] = useState<ConnectedRepo[]>([])
  const [analysis, setAnalysis] = useState<RepositoryAnalysis | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'issues' | 'suggestions' | 'refactoring' | 'metrics'>('overview')
  const [showRepoSelector, setShowRepoSelector] = useState(false)

  const fetchRepos = async () => {
    try {
      const res = await fetch('/api/repositories')
      if (res.ok) {
        const data = await res.json()
        setRepos(data.repositories.filter((r: ConnectedRepo) => r.isConnected))
      }
    } catch (error) {
      console.error('Failed to fetch repos:', error)
    }
  }

  const handleAnalyze = async (repoId: string) => {
    setIsAnalyzing(true)
    try {
      const res = await fetch('/api/repositories/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repositoryId: repoId }),
      })
      const data = await res.json()
      if (data.analysis) {
        setAnalysis(data.analysis)
        toast({ title: 'Analysis complete!', description: 'Repository analysis finished successfully.' })
      } else {
        toast({ title: 'Analysis failed', description: data.error || 'Unknown error', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to analyze repository', variant: 'destructive' })
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleUrlAnalyze = async () => {
    if (!url.trim()) return
    const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/)
    if (!match) {
      toast({ title: 'Invalid URL', description: 'Please enter a valid GitHub repository URL', variant: 'destructive' })
      return
    }
    
    setIsAnalyzing(true)
    try {
      const res = await fetch('/api/repositories/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      })
      const data = await res.json()
      if (data.analysis) {
        setAnalysis(data.analysis)
        toast({ title: 'Analysis complete!', description: 'Repository analysis finished successfully.' })
      } else {
        toast({ title: 'Analysis failed', description: data.error || 'Unknown error', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to analyze repository', variant: 'destructive' })
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-border">
        <DashboardSidebar onSelectRepo={setSelectedRepo} repos={repos} />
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
            {/* Input Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-6 h-6 text-primary" />
                  Repository Analysis
                </CardTitle>
                <p className="text-muted-foreground">
                  Enter a GitHub repository URL or select a connected repository to analyze code quality, architecture, and more.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="https://github.com/owner/repo"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    className="flex-1"
                    disabled={isAnalyzing}
                  />
                  <Button
                    onClick={handleUrlAnalyze}
                    disabled={isAnalyzing || !url.trim()}
                    size="lg"
                    className="gap-2"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Analyze
                      </>
                    )}
                  </Button>
                </div>
                
                <Separator>Or select connected repository</Separator>
                
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {repos.slice(0, 6).map(repo => (
                    <RepoCard
                      key={repo.id}
                      repo={repo}
                      selected={selectedRepo?.id === repo.id}
                      onClick={() => setSelectedRepo(repo)}
                      analyzing={isAnalyzing && selectedRepo?.id === repo.id}
                    />
                  ))}
                  {repos.length > 6 && (
                    <Button variant="outline" className="col-span-full" onClick={() => setShowRepoSelector(true)}>
                      View all {repos.length} repositories
                    </Button>
                  )}
                </div>
                
                {selectedRepo && (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20">
                    <div className="flex items-center gap-2">
                      <Github className="w-5 h-5 text-primary" />
                      <span className="font-medium">{selectedRepo.fullName}</span>
                    </div>
                    <Button
                      onClick={() => handleAnalyze(selectedRepo.id)}
                      disabled={isAnalyzing}
                      size="sm"
                    >
                      {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Analyze Repository'}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Results */}
            {analysis && (
              <AnalysisResults analysis={analysis} activeTab={activeTab} setActiveTab={setActiveTab} />
            )}

            {/* Empty State */}
            {!analysis && !isAnalyzing && (
              <Card className="text-center py-16">
                <CardContent>
                  <Brain className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-xl font-medium mb-2">Ready to analyze</h3>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Enter a GitHub repository URL above or connect your repositories to get AI-powered insights on code quality, architecture, security, and more.
                  </p>
                  <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4" />Architecture & Design</span>
                    <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4" />Code Quality & Readability</span>
                    <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4" />Security Vulnerabilities</span>
                    <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4" />Performance Issues</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  )
}

function RepoCard({ repo, selected, onClick, analyzing }: { repo: ConnectedRepo; selected: boolean; onClick: () => void; analyzing: boolean }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'relative p-3 rounded-xl border-2 transition-all text-left',
        selected
          ? 'border-primary bg-primary/5'
          : 'border-border hover:border-primary/50 hover:bg-accent/50'
      )}
    >
      {selected && (
        <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
          <CheckCircle className="w-3 h-3 text-primary-foreground" />
        </div>
      )}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Github className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate">{repo.fullName}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
            {repo.language && <span>{repo.language}</span>}
            <span>{formatNumber(repo.stargazersCount)} ⭐</span>
            {repo.isPrivate && <Badge variant="secondary" className="text-[10px]">Private</Badge>}
          </div>
        </div>
        {analyzing && <Loader2 className="w-5 h-5 animate-spin text-primary" />}
      </div>
    </button>
  )
}

function DashboardSidebar({ onSelectRepo, repos }: { onSelectRepo: (repo: ConnectedRepo) => void; repos: ConnectedRepo[] }) {
  return (
    <div className="flex h-full flex-col border-r border-border bg-card">
      <div className="flex h-16 items-center justify-between px-6 border-b border-border">
        <h1 className="text-xl font-bold gradient-text">Quantum</h1>
      </div>
      <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
        <SidebarLink href="/dashboard">Dashboard</SidebarLink>
        <SidebarLink href="/repositories">Repositories</SidebarLink>
        <SidebarLink href="/analyze" active>Analyze</SidebarLink>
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

function AnalysisResults({ analysis, activeTab, setActiveTab }: { analysis: RepositoryAnalysis; activeTab: string; setActiveTab: (tab: string) => void }) {
  const { healthScore, summary, strengths, issues, suggestions, refactoring, metrics, architecture, readability, maintainability, documentation, security } = analysis

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Brain },
    { id: 'issues', label: `Issues (${issues.length})`, icon: AlertTriangle },
    { id: 'suggestions', label: `Suggestions (${suggestions.length})`, icon: Sparkles },
    { id: 'refactoring', label: `Refactoring (${refactoring.length})`, icon: ChevronRight },
    { id: 'metrics', label: 'Metrics', icon: Search },
  ]

  return (
    <div className="space-y-6">
      {/* Health Score */}
      <Card className="overflow-hidden">
        <CardContent className="p-6">
          <div className="grid gap-6 md:grid-cols-6">
            <HealthScoreCard title="Overall" score={healthScore.overall} icon={Brain} />
            <HealthScoreCard title="Architecture" score={healthScore.architecture} icon={ChevronRight} />
            <HealthScoreCard title="Readability" score={healthScore.readability} icon={Search} />
            <HealthScoreCard title="Maintainability" score={healthScore.maintainability} icon={ChevronRight} />
            <HealthScoreCard title="Documentation" score={healthScore.documentation} icon={Sparkles} />
            <HealthScoreCard title="Security" score={healthScore.security} icon={AlertOctagon} />
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-4 border-b border-border">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-t-lg transition-colors border-b-2 -mb-px',
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {activeTab === 'overview' && <OverviewTab analysis={analysis} />}
          {activeTab === 'issues' && <IssuesTab issues={issues} />}
          {activeTab === 'suggestions' && <SuggestionsTab suggestions={suggestions} />}
          {activeTab === 'refactoring' && <RefactoringTab refactoring={refactoring} />}
          {activeTab === 'metrics' && <MetricsTab metrics={metrics} />}
        </CardContent>
      </Card>
    </div>
  )
}

function HealthScoreCard({ title, score, icon: Icon }: { title: string; score: number; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className={cn('text-center p-4 rounded-xl', getScoreBg(score))}>
      <div className="relative w-20 h-20 mx-auto mb-2">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-muted-foreground/20"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray={283}
            strokeDashoffset={283 - (283 * score) / 100}
            strokeLinecap="round"
            className={cn('transition-all duration-1000', getScoreColor(score))}
            style={{ filter: 'drop-shadow(0 0 4px currentColor)' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn('text-2xl font-bold', getScoreColor(score))}>{score}</span>
        </div>
      </div>
      <Icon className={cn('w-5 h-5 mx-auto mb-1', getScoreColor(score))} />
      <p className="text-sm font-medium">{title}</p>
    </div>
  )
}

function OverviewTab({ analysis }: { analysis: RepositoryAnalysis }) {
  const { summary, strengths, architecture, readability, maintainability, documentation, security } = analysis

  return (
    <div className="space-y-6 pt-4">
      <div>
        <h4 className="font-medium mb-3">Summary</h4>
        <p className="text-muted-foreground prose max-w-none">{summary}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <CategoryCard title="Architecture" analysis={architecture} />
        <CategoryCard title="Readability" analysis={readability} />
        <CategoryCard title="Maintainability" analysis={maintainability} />
        <CategoryCard title="Documentation" analysis={documentation} />
        <CategoryCard title="Security" analysis={security} />
      </div>

      {strengths.length > 0 && (
        <div>
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            Strengths
          </h4>
          <div className="flex flex-wrap gap-2">
            {strengths.map((strength, i) => (
              <Badge key={i} variant="outline" className="bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                {strength}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function CategoryCard({ title, analysis }: { title: string; analysis: CategoryAnalysis }) {
  const { score, findings, recommendations } = analysis
  return (
    <div className="p-4 rounded-xl border border-border/50">
      <div className="flex items-center justify-between mb-3">
        <h5 className="font-medium">{title}</h5>
        <span className={cn('text-sm font-bold', getScoreColor(score))}>{score}/100</span>
      </div>
      <Progress value={score} className="h-2 mb-3" />
      {findings.length > 0 && (
        <div className="space-y-1 text-sm">
          {findings.slice(0, 3).map((f, i) => (
            <div key={i} className="flex items-center gap-1 text-muted-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              {f}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function IssuesTab({ issues }: { issues: Issue[] }) {
  if (issues.length === 0) {
    return <EmptyState icon={AlertTriangle} title="No issues found" description="Great job! No issues were detected in this analysis." />
  }

  return (
    <div className="space-y-3 pt-4">
      {issues.map((issue, index) => (
        <IssueCard key={issue.id || index} issue={issue} />
      ))}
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
    <div className="p-4 rounded-xl border border-border/50">
      <div className="flex items-start gap-3">
        <div className={cn('flex-shrink-0 px-2 py-1 rounded text-xs font-medium', severityColors[issue.severity])}>
          {issue.severity.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium">{issue.message}</span>
            <Badge variant="outline" className="text-xs capitalize">{issue.type}</Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1 font-mono">{issue.file}{issue.line ? `:${issue.line}` : ''}</p>
          {issue.suggestion && (
            <p className="text-sm mt-2 p-2 rounded bg-muted">
              <strong>Suggestion:</strong> {issue.suggestion}
            </p>
          )}
          {issue.codeSnippet && (
            <pre className="mt-2 p-2 rounded bg-muted/50 overflow-x-auto text-xs">
              <code>{issue.codeSnippet}</code>
            </pre>
          )}
        </div>
      </div>
    </div>
  )
}

function SuggestionsTab({ suggestions }: { suggestions: Suggestion[] }) {
  if (suggestions.length === 0) {
    return <EmptyState icon={Sparkles} title="No suggestions" description="No improvement suggestions at this time." />
  }

  return (
    <div className="space-y-3 pt-4">
      {suggestions.map((suggestion, index) => (
        <SuggestionCard key={suggestion.id || index} suggestion={suggestion} />
      ))}
    </div>
  )
}

function SuggestionCard({ suggestion }: { suggestion: Suggestion }) {
  const impactColors = {
    high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  }

  return (
    <div className="p-4 rounded-xl border border-border/50">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h5 className="font-medium">{suggestion.title}</h5>
            <Badge variant="outline" className={cn('text-xs', impactColors[suggestion.impact])}>
              {suggestion.impact} impact
            </Badge>
            <Badge variant="outline" className="text-xs">
              {suggestion.effort} effort
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{suggestion.description}</p>
          <p className="text-xs text-muted-foreground mt-1 font-mono">{suggestion.file}{suggestion.line ? `:${suggestion.line}` : ''}</p>
          
          {suggestion.beforeCode && suggestion.afterCode && (
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Before</p>
                <pre className="p-2 rounded bg-red-50 dark:bg-red-900/20 text-xs overflow-x-auto"><code>{suggestion.beforeCode}</code></pre>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">After</p>
                <pre className="p-2 rounded bg-green-50 dark:bg-green-900/20 text-xs overflow-x-auto"><code>{suggestion.afterCode}</code></pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function RefactoringTab({ refactoring }: { refactoring: RefactoringOpportunity[] }) {
  if (refactoring.length === 0) {
    return <EmptyState icon={ChevronRight} title="No refactoring opportunities" description="No major refactoring opportunities identified." />
  }

  return (
    <div className="space-y-3 pt-4">
      {refactoring.map((ref, index) => (
        <RefactoringCard key={ref.id || index} ref={ref} />
      ))}
    </div>
  )
}

function RefactoringCard({ ref }: { ref: RefactoringOpportunity }) {
  const effortColors = {
    high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  }

  return (
    <div className="p-4 rounded-xl border border-border/50">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <h5 className="font-medium mb-1">{ref.title}</h5>
          <p className="text-sm text-muted-foreground mb-2">{ref.description}</p>
          
          <div className="flex flex-wrap gap-2 mb-2">
            <Badge variant="outline" className={cn('text-xs', effortColors[ref.estimatedEffort])}>
              {ref.estimatedEffort} effort
            </Badge>
            {ref.files.slice(0, 3).map((f, i) => (
              <Badge key={i} variant="secondary" className="text-[10px] font-mono">{f}</Badge>
            ))}
            {ref.files.length > 3 && <Badge variant="secondary" className="text-[10px]">+{ref.files.length - 3} more</Badge>}
          </div>

          <div className="grid gap-2 text-sm">
            <div>
              <p className="font-medium text-green-600 dark:text-green-400 mb-1">Benefits</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-0.5">
                {ref.benefits.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
            {ref.risks.length > 0 && (
              <div>
                <p className="font-medium text-red-600 dark:text-red-400 mb-1">Risks</p>
                <ul className="list-disc list-inside text-muted-foreground space-y-0.5">
                  {ref.risks.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function MetricsTab({ metrics }: { metrics: any }) {
  if (!metrics) return <EmptyState icon={Search} title="No metrics available" description="Metrics data not available for this analysis." />

  return (
    <div className="space-y-6 pt-4">
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Total Files" value={metrics.totalFiles} icon="📁" />
        <MetricCard label="Total Lines" value={formatNumber(metrics.totalLines)} icon="📄" />
        <MetricCard label="Languages" value={Object.keys(metrics.languages || {}).length} icon="🌐" />
      </div>

      {metrics.languages && (
        <div>
          <h4 className="font-medium mb-3">Language Distribution</h4>
          <div className="space-y-2">
            {Object.entries(metrics.languages).map(([lang, lines]) => (
              <LanguageBar key={lang} language={lang} lines={lines as number} total={metrics.totalLines} />
            ))}
          </div>
        </div>
      )}

      {metrics.frameworks && metrics.frameworks.length > 0 && (
        <div>
          <h4 className="font-medium mb-3">Detected Frameworks</h4>
          <div className="flex flex-wrap gap-2">
            {metrics.frameworks.map((f: string, i: number) => (
              <Badge key={i} variant="outline">{f}</Badge>
            ))}
          </div>
        </div>
      )}

      {metrics.dependencies && metrics.dependencies.length > 0 && (
        <div>
          <h4 className="font-medium mb-3">Top Dependencies</h4>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {metrics.dependencies.slice(0, 20).map((dep: any, i: number) => (
              <div key={i} className="flex items-center justify-between text-sm p-2 rounded hover:bg-accent">
                <span className="font-mono">{dep.name}</span>
                <span className="text-muted-foreground">{dep.version} <span className="text-xs">({dep.type})</span></span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function MetricCard({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  return (
    <div className="p-4 rounded-xl border border-border/50">
      <div className="text-3xl mb-1">{icon}</div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
}

function LanguageBar({ language, lines, total }: { language: string; lines: number; total: number }) {
  const percentage = (lines / total) * 100
  return (
    <div className="flex items-center gap-3">
      <span className="w-24 text-sm font-medium truncate">{language}</span>
      <div className="flex-1 h-2 rounded bg-muted overflow-hidden">
        <div className="h-full bg-primary rounded" style={{ width: `${percentage}%` }} />
      </div>
      <span className="w-20 text-sm text-muted-foreground text-right">{formatNumber(lines)}</span>
    </div>
  )
}

function EmptyState({ icon: Icon, title, description }: { icon: React.ComponentType<{ className?: string }>; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Icon className="w-16 h-16 text-muted-foreground/50 mb-4" />
      <h3 className="text-lg font-medium mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-md">{description}</p>
    </div>
  )
}