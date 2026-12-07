'use client'

import { signIn } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Github, Code, Sparkles, Shield, Zap, ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'

export default function LoginPage() {
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'
  const error = searchParams.get('error')

  const handleGitHubLogin = () => {
    signIn('github', { callbackUrl })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted/50 px-4">
      <div className="w-full max-w-md">
        {/* Logo/Brand */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/80 mb-4">
            <Code className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Quantum Code Reviewer</h1>
          <p className="text-muted-foreground mt-2">AI-Powered GitHub Code Review Platform</p>
        </motion.div>

        {/* Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <Card className="border-border/50 shadow-xl">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Sign in with GitHub</CardTitle>
              <CardDescription>
                Connect your GitHub account to start analyzing repositories and reviewing code with AI
              </CardDescription>
            </CardHeader>
            
            {error && (
              <CardContent className="text-center">
                <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                  Authentication failed. Please try again.
                </div>
              </CardContent>
            )}

            <CardContent className="space-y-4">
              <Button
                onClick={handleGitHubLogin}
                className="w-full gap-2"
                size="lg"
              >
                <Github className="w-5 h-5" />
                <span>Continue with GitHub</span>
              </Button>

              <Separator>Or continue with</Separator>

              <Button variant="outline" className="w-full gap-2" size="lg" disabled>
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>Continue with Google</span>
              </Button>
            </CardContent>

            <CardFooter className="flex flex-col space-y-4">
              <p className="text-xs text-center text-muted-foreground">
                By continuing, you agree to our{' '}
                <a href="/terms" className="underline hover:text-primary">Terms of Service</a>{' '}
                and{' '}
                <a href="/privacy" className="underline hover:text-primary">Privacy Policy</a>
              </p>
            </CardFooter>
          </Card>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-8 grid grid-cols-3 gap-4 text-center"
        >
          <div className="p-4 rounded-xl bg-card border border-border/50">
            <Sparkles className="w-6 h-6 mx-auto text-primary mb-2" />
            <h3 className="font-semibold text-sm">AI Analysis</h3>
            <p className="text-xs text-muted-foreground mt-1">Deep code understanding</p>
          </div>
          <div className="p-4 rounded-xl bg-card border border-border/50">
            <Shield className="w-6 h-6 mx-auto text-primary mb-2" />
            <h3 className="font-semibold text-sm">Security First</h3>
            <p className="text-xs text-muted-foreground mt-1">Your code stays private</p>
          </div>
          <div className="p-4 rounded-xl bg-card border border-border/50">
            <Zap className="w-6 h-6 mx-auto text-primary mb-2" />
            <h3 className="font-semibold text-sm">Lightning Fast</h3>
            <p className="text-xs text-muted-foreground mt-1">Results in seconds</p>
          </div>
        </motion.div>
      </div>

      {/* Background decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/5 blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-primary/5 blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
    </div>
  )
}