'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'

export function RepositoriesSkeleton() {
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
          <div className="flex items-center justify-between">
            <div>
              <div className="h-8 w-48 animate-pulse bg-muted rounded" />
              <div className="h-4 w-64 animate-pulse bg-muted rounded mt-2" />
            </div>
            <div className="h-10 w-24 animate-pulse bg-muted rounded" />
          </div>
          
          <div className="h-10 w-80 animate-pulse bg-muted rounded" />
          
          <div className="flex gap-4 border-b border-border">
            <div className="h-8 w-40 animate-pulse bg-muted rounded" />
            <div className="h-8 w-40 animate-pulse bg-muted rounded" />
          </div>
          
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
        </div>
      </main>
    </div>
  )
}