'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function AnalyzeSkeleton() {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-border">
        <div className="flex h-16 items-center px-6 border-b border-border">
          <div className="w-32 h-8 animate-pulse bg-muted rounded" />
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-10 animate-pulse bg-muted rounded-lg" />
          ))}
        </nav>
      </aside>
      
      <main className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur h-16">
          <div className="h-full animate-pulse bg-muted" />
        </header>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="animate-pulse h-6 w-48 bg-muted rounded" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <div className="h-10 w-full animate-pulse bg-muted rounded flex-1" />
                <div className="h-10 w-32 animate-pulse bg-muted rounded" />
              </div>
              <div className="h-4 w-48 animate-pulse bg-muted rounded" />
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="h-24 animate-pulse bg-muted rounded-xl border" />
                ))}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="grid gap-6 md:grid-cols-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="animate-pulse">
                    <div className="w-20 h-20 mx-auto mb-2 rounded-full bg-muted" />
                    <div className="h-4 w-24 bg-muted rounded" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <div className="flex items-center gap-4 border-b border-border">
                <div className="animate-pulse h-8 w-32 bg-muted rounded" />
                <div className="animate-pulse h-8 w-32 bg-muted rounded" />
                <div className="animate-pulse h-8 w-32 bg-muted rounded" />
                <div className="animate-pulse h-8 w-32 bg-muted rounded" />
                <div className="animate-pulse h-8 w-32 bg-muted rounded" />
              </div>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-20 animate-pulse bg-muted rounded-lg border" />
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}