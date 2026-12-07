'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Github, FileText, Sparkles, Loader2, Download, Copy, ExternalLink, FileCode, FileQuestion, GitBranch, History } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { DocumentType, GeneratedDoc } from '@/types'
import { cn, formatRelativeTime } from '@/lib/utils'

const DOC_TYPES: { type: DocumentType; label: string; description: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { type: 'README', label: 'README.md', description: 'Project overview, installation, usage, and contribution guide', icon: FileText },
  { type: 'API_DOCS', label: 'API Documentation', description: 'Auto-generated API reference from source code', icon: FileCode },
  { type: 'CONTRIBUTING', label: 'Contributing Guide', description: 'Guidelines for contributors and pull request process', icon: FileQuestion },
  { type: 'CHANGELOG', label: 'Changelog', description: 'Version history and release notes', icon: History },
  { type: 'ARCHITECTURE', label: 'Architecture Docs', description: 'System design, patterns, and technical decisions', icon: GitBranch },
]

export function DocsContent() {
  const { toast } = useToast()
  const [url, setUrl] = useState('')
  const [selectedRepo, setSelectedRepo] = useState<{ id: string; fullName: string } | null>(null)
  const [repos, setRepos] = useState<{ id: string; fullName: string; htmlUrl: string }[]>([])
  const [selectedTypes, setSelectedTypes] = useState<DocumentType[]>(['README', 'API_DOCS'])
  const [branch, setBranch] = useState('main')
  const [generatedDocs, setGeneratedDocs] = useState<Record<DocumentType, GeneratedDoc | null>>({} as any)
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeTab, setActiveTab] = useState<'generate' | 'history'>('generate')
  const [pastDocs, setPastDocs] = useState<Array<{ id: string; type: DocumentType; title: string; repositoryName: string; repositoryUrl: string; createdAt: string }>>([])

  const fetchRepos = async () => {
    try {
      const res = await fetch('/api/repositories')
      if (res.ok) {
        const data = await res.json()
        setRepos(data.repositories.filter((r: any) => r.isConnected))
      }
    } catch (error) {
      console.error('Failed to fetch repos:', error)
    }
  }

  const fetchPastDocs = async () => {
    try {
      const res = await fetch('/api/docs/history')
      if (res.ok) {
        const data = await res.json()
        setPastDocs(data.documents)
      }
    } catch (error) {
      console.error('Failed to fetch past docs:', error)
    }
  }

  const handleGenerate = async () => {
    if (selectedTypes.length === 0) {
      toast({ title: 'Select at least one document type', variant: 'destructive' })
      return
    }

    if (!selectedRepo) {
      const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/)
      if (!match) {
        toast({ title: 'Invalid URL', description: 'Please enter a valid GitHub repository URL', variant: 'destructive' })
        return
      }
    }

    setIsGenerating(true)
    try {
      const res = await fetch('/api/docs/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repositoryId: selectedRepo?.id,
          url: selectedRepo ? undefined : url.trim(),
          types: selectedTypes,
          branch,
        }),
      })
      const data = await res.json()
      if (data.documents) {
        const docsMap: Record<DocumentType, GeneratedDoc | null> = {} as any
        data.documents.forEach((doc: GeneratedDoc) => {
          docsMap[doc.type] = doc
        })
        setGeneratedDocs(docsMap)
        toast({ title: 'Documentation generated!', description: `${data.documents.length} document(s) created successfully.` })
        fetchPastDocs()
      } else {
        toast({ title: 'Generation failed', description: data.error || 'Unknown error', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to generate documentation', variant: 'destructive' })
    } finally {
      setIsGenerating(false)
    }
  }

  const copyToClipboard = (content: string) => {
    navigator.clipboard.writeText(content)
    toast({ title: 'Copied!', description: 'Documentation copied to clipboard' })
  }

  const downloadDoc = (doc: GeneratedDoc) => {
    const blob = new Blob([doc.content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = doc.filePath || `${doc.type.toLowerCase()}.md`
    a.click()
    URL.revokeObjectURL(url)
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
                <TabsTrigger value="generate" className="flex-1">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate
                </TabsTrigger>
                <TabsTrigger value="history" className="flex-1">
                  <History className="w-4 h-4 mr-2" />
                  History
                </TabsTrigger>
              </TabsList>

              <TabsContent value="generate" className="space-y-6">
                {/* Input Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-6 h-6 text-primary" />
                      Documentation Generator
                    </CardTitle>
                    <p className="text-muted-foreground">
                      Generate comprehensive documentation from your codebase using AI.
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Repository Input */}
                    <div className="space-y-4">
                      <div className="flex gap-2">
                        <Input
                          placeholder="https://github.com/owner/repo"
                          value={url}
                          onChange={e => setUrl(e.target.value)}
                          className="flex-1"
                          disabled={isGenerating || !!selectedRepo}
                        />
                        {selectedRepo ? (
                          <Button variant="outline" onClick={() => setSelectedRepo(null)}>
                            <X className="w-4 h-4 mr-2" />
                            Change
                          </Button>
                        ) : (
                          <Button
                            onClick={() => {
                              const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/)
                              if (match) {
                                const repo = repos.find(r => r.fullName === `${match[1]}/${match[2]}`)
                                if (repo) setSelectedRepo({ id: repo.id, fullName: repo.fullName })
                              }
                            }}
                            disabled={isGenerating || !url.trim()}
                            size="lg"
                            className="gap-2"
                          >
                            <Github className="w-4 h-4" />
                            Select
                          </Button>
                        )}
                      </div>

                      {selectedRepo && (
                        <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20">
                          <div className="flex items-center gap-2">
                            <Github className="w-5 h-5 text-primary" />
                            <span className="font-medium">{selectedRepo.fullName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="text-sm">Branch:</Label>
                            <Input
                              value={branch}
                              onChange={e => setBranch(e.target.value)}
                              placeholder="main"
                              className="w-40"
                            />
                          </div>
                        </div>
                      )}

                      <Separator>Or select connected repository</Separator>
                      
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 max-h-60 overflow-y-auto">
                        {repos.slice(0, 9).map(repo => (
                          <button
                            key={repo.id}
                            onClick={() => setSelectedRepo({ id: repo.id, fullName: repo.fullName })}
                            className={cn(
                              'p-3 rounded-xl border-2 transition-all text-left',
                              selectedRepo?.id === repo.id
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50 hover:bg-accent/50'
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <Github className="w-5 h-5 text-primary" />
                              <span className="font-medium truncate flex-1">{repo.fullName}</span>
                              {selectedRepo?.id === repo.id && (
                                <CheckCircle className="w-4 h-4 text-primary" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Document Types */}
                    <div className="space-y-4">
                      <h4 className="font-medium">Select document types to generate</h4>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {DOC_TYPES.map(docType => (
                          <DocTypeCard
                            key={docType.type}
                            docType={docType}
                            selected={selectedTypes.includes(docType.type)}
                            onToggle={() => setSelectedTypes(prev =>
                              prev.includes(docType.type)
                                ? prev.filter(t => t !== docType.type)
                                : [...prev, docType.type]
                            )}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Generate Button */}
                    <Button
                      onClick={handleGenerate}
                      disabled={isGenerating || selectedTypes.length === 0 || (!selectedRepo && !url.trim())}
                      size="lg"
                      className="w-full gap-2"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Generate Documentation
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>

                {/* Generated Docs */}
                {Object.keys(generatedDocs).some(key => generatedDocs[key as DocumentType]) && (
                  <GeneratedDocsDisplay
                    docs={generatedDocs}
                    onCopy={copyToClipboard}
                    onDownload={downloadDoc}
                  />
                )}

                {/* Empty State */}
                {!isGenerating && Object.keys(generatedDocs).every(key => !generatedDocs[key as DocumentType]) && (
                  <Card className="text-center py-16">
                    <CardContent>
                      <FileText className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                      <h3 className="text-xl font-medium mb-2">Ready to generate</h3>
                      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                        Select a repository and choose document types to generate AI-powered documentation.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="history" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Documentation History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {pastDocs.length === 0 ? (
                      <div className="text-center py-12">
                        <History className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
                        <h3 className="text-lg font-medium mb-1">No documents generated yet</h3>
                        <p className="text-muted-foreground">Your generated documentation history will appear here</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {pastDocs.map((doc, index) => (
                          <motion.div
                            key={doc.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                            className="p-4 rounded-lg border border-border/50 hover:bg-accent/50 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <Badge variant="outline">{doc.type}</Badge>
                                  <span className="font-medium">{doc.title}</span>
                                </div>
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                  <a href={doc.repositoryUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary">
                                    <Github className="w-3 h-3 mr-1" />
                                    {doc.repositoryName}
                                  </a>
                                  <span>
                                    <History className="w-3 h-3 mr-1" />
                                    {formatRelativeTime(doc.createdAt)}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button variant="ghost" size="icon" onClick={() => viewDoc(doc.id)}>
                                  <FileText className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => downloadDocFromHistory(doc.id)}>
                                  <Download className="w-4 h-4" />
                                </Button>
                              </div>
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

function DocTypeCard({ docType, selected, onToggle }: { docType: typeof DOC_TYPES[0]; selected: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        'relative p-4 rounded-xl border-2 transition-all text-left',
        selected
          ? 'border-primary bg-primary/5'
          : 'border-border hover:border-primary/50 hover:bg-accent/50'
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0', selected ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary')}>
          <docType.icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium">{docType.label}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{docType.description}</p>
        </div>
        {selected && (
          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
            <CheckCircle className="w-3 h-3 text-primary-foreground" />
          </div>
        )}
      </div>
    </button>
  )
}

function GeneratedDocsDisplay({ docs, onCopy, onDownload }: { docs: Record<DocumentType, GeneratedDoc | null>; onCopy: (content: string) => void; onDownload: (doc: GeneratedDoc) => void }) {
  const availableDocs = Object.entries(docs).filter(([_, doc]) => doc !== null) as [DocumentType, GeneratedDoc][]

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary" />
        Generated Documentation ({availableDocs.length})
      </h3>
      
      <Tabs defaultValue={availableDocs[0]?.[0] || 'README'} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          {availableDocs.map(([type, doc]) => (
            <TabsTrigger key={type} value={type} className="px-2 py-2 text-sm">
              {doc.title}
            </TabsTrigger>
          ))}
        </TabsList>
        {availableDocs.map(([type, doc]) => (
          <TabsContent key={type} value={type} className="pt-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium">{doc.title}</h4>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => onCopy(doc.content)} className="gap-1">
                  <Copy className="w-4 h-4" />
                  Copy
                </Button>
                <Button variant="outline" size="sm" onClick={() => onDownload(doc)} className="gap-1">
                  <Download className="w-4 h-4" />
                  Download
                </Button>
              </div>
            </div>
            <div className="prose max-w-none p-4 rounded-lg border border-border/50 bg-muted/30 max-h-[600px] overflow-y-auto">
              <pre className="whitespace-pre-wrap font-mono text-sm">{doc.content}</pre>
            </div>
          </TabsContent>
        ))}
      </Tabs>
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
        <SidebarLink href="/reviews">PR Reviews</SidebarLink>
        <SidebarLink href="/docs" active>Documentation</SidebarLink>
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

async function viewDoc(docId: string) {
  // Navigate to view document
}

async function downloadDocFromHistory(docId: string) {
  // Download document from history
}