'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function DashboardSkeleton() {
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
        <div className="p-4 border-t border-border">
          <div className="h-16 animate-pulse bg-muted rounded-lg" />
        </div>
      </aside>
      
      <main className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur h-16">
          <div className="h-full animate-pulse bg-muted" />
        </header>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Card key={i}>
                <CardContent className="p-5">
                  <div className="h-4 w-24 animate-pulse bg-muted rounded mb-2" />
                  <div className="h-8 w-32 animate-pulse bg-muted rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="animate-pulse h-5 w-32 bg-muted rounded" />
              </CardHeader>
              <CardContent className="h-64 animate-pulse bg-muted rounded" />
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="animate-pulse h-5 w-32 bg-muted rounded" />
              </CardHeader>
              <CardContent className="h-64 animate-pulse bg-muted rounded" />
            </Card>
          </div>
          
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="animate-pulse h-5 w-32 bg-muted rounded" />
              </CardHeader>
              <CardContent className="space-y-3">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="h-16 animate-pulse bg-muted rounded-lg" />
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="animate-pulse h-5 w-32 bg-muted rounded" />
              </CardHeader>
              <CardContent className="space-y-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-16 animate-pulse bg-muted rounded-lg" />
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}