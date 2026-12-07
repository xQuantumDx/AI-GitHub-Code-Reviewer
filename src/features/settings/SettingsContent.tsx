'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Github, User, Key, Bell, Shield, Palette, Database, Trash2, Save, Loader2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useTheme } from 'next-themes'
import { cn } from '@/lib/utils'

export function SettingsContent() {
  const { toast } = useToast()
  const { theme, setTheme } = useTheme()
  const [activeTab, setActiveTab] = useState<'profile' | 'appearance' | 'notifications' | 'integrations' | 'danger'>('profile')
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    githubUsername: '',
    notifications: {
      email: true,
      prReviews: true,
      analyses: true,
      docs: true,
      weekly: false,
    },
    appearance: {
      theme: theme,
      compactMode: false,
      animations: true,
    },
  })

  const handleSave = async (section: string) => {
    setSaving(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    setSaving(false)
    toast({ title: 'Saved', description: `${section} settings updated successfully` })
  }

  const handleDangerAction = async (action: string) => {
    if (!confirm(`Are you sure you want to ${action}? This action cannot be undone.`)) return
    setSaving(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    setSaving(false)
    toast({ title: 'Done', description: `${action} completed`, variant: 'destructive' })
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
            className="max-w-4xl mx-auto space-y-6"
          >
            <div>
              <h1 className="text-3xl font-bold">Settings</h1>
              <p className="text-muted-foreground">Manage your account, preferences, and integrations</p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="profile"><User className="w-4 h-4 mr-2" />Profile</TabsTrigger>
                <TabsTrigger value="appearance"><Palette className="w-4 h-4 mr-2" />Appearance</TabsTrigger>
                <TabsTrigger value="notifications"><Bell className="w-4 h-4 mr-2" />Notifications</TabsTrigger>
                <TabsTrigger value="integrations"><Key className="w-4 h-4 mr-2" />Integrations</TabsTrigger>
                <TabsTrigger value="danger"><Trash2 className="w-4 h-4 mr-2" />Danger</TabsTrigger>
              </TabsList>

              <TabsContent value="profile" className="pt-6 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5" />
                      Profile
                    </CardTitle>
                    <CardDescription>Manage your personal information</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center gap-6">
                      <Avatar className="h-20 w-20">
                        <AvatarImage src="/avatar.png" alt="User" />
                        <AvatarFallback>
                          <User className="w-8 h-8" />
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <Button variant="outline" className="gap-2">
                          <Upload className="w-4 h-4" />
                          Change Avatar
                        </Button>
                        <p className="text-sm text-muted-foreground mt-2">JPG, GIF or PNG. Max 2MB.</p>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="name">Display Name</Label>
                        <Input id="name" value={formData.name} onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="John Doe" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" value={formData.email} onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))} placeholder="john@example.com" disabled />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="githubUsername">GitHub Username</Label>
                        <Input id="githubUsername" value={formData.githubUsername} onChange={e => setFormData(prev => ({ ...prev, githubUsername: e.target.value }))} placeholder="johndoe" />
                      </div>
                    </div>
                    
                    <Button onClick={() => handleSave('Profile')} disabled={saving} className="gap-2">
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      Save Changes
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="appearance" className="pt-6 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Palette className="w-5 h-5" />
                      Appearance
                    </CardTitle>
                    <CardDescription>Customize how Quantum looks and feels</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label>Theme</Label>
                      <div className="grid grid-cols-3 gap-3">
                        {['light', 'dark', 'system'].map(t => (
                          <button
                            key={t}
                            onClick={() => setTheme(t as any)}
                            className={cn(
                              'p-4 rounded-lg border-2 transition-all text-left',
                              theme === t ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                            )}
                          >
                            <div className="font-medium capitalize">{t}</div>
                            <div className="text-sm text-muted-foreground mt-1">
                              {t === 'system' ? 'Matches your system setting' : `${t.charAt(0).toUpperCase() + t.slice(1)} mode`}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-4">
                      <SettingToggle
                        label="Compact Mode"
                        description="Reduce spacing for a denser UI"
                        checked={formData.appearance.compactMode}
                        onChange={checked => setFormData(prev => ({ ...prev, appearance: { ...prev.appearance, compactMode: checked } }))}
                      />
                      <SettingToggle
                        label="Animations"
                        description="Enable smooth transitions and animations"
                        checked={formData.appearance.animations}
                        onChange={checked => setFormData(prev => ({ ...prev, appearance: { ...prev.appearance, animations: checked } }))}
                      />
                    </div>
                    
                    <Button onClick={() => handleSave('Appearance')} disabled={saving} className="gap-2">
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      Save Changes
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="notifications" className="pt-6 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="w-5 h-5" />
                      Notifications
                    </CardTitle>
                    <CardDescription>Choose what notifications you want to receive</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <SettingToggle
                        label="Email Notifications"
                        description="Receive email updates about your account"
                        checked={formData.notifications.email}
                        onChange={checked => setFormData(prev => ({ ...prev, notifications: { ...prev.notifications, email: checked } }))}
                      />
                      <SettingToggle
                        label="PR Review Complete"
                        description="Notify when a PR review finishes"
                        checked={formData.notifications.prReviews}
                        onChange={checked => setFormData(prev => ({ ...prev, notifications: { ...prev.notifications, prReviews: checked } }))}
                      />
                      <SettingToggle
                        label="Analysis Complete"
                        description="Notify when repository analysis finishes"
                        checked={formData.notifications.analyses}
                        onChange={checked => setFormData(prev => ({ ...prev, notifications: { ...prev.notifications, analyses: checked } }))}
                      />
                      <SettingToggle
                        label="Documentation Generated"
                        description="Notify when docs are ready"
                        checked={formData.notifications.docs}
                        onChange={checked => setFormData(prev => ({ ...prev, notifications: { ...prev.notifications, docs: checked } }))}
                      />
                      <SettingToggle
                        label="Weekly Digest"
                        description="Receive a weekly summary of activity"
                        checked={formData.notifications.weekly}
                        onChange={checked => setFormData(prev => ({ ...prev, notifications: { ...prev.notifications, weekly: checked } }))}
                      />
                    </div>
                    
                    <Button onClick={() => handleSave('Notifications')} disabled={saving} className="gap-2">
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      Save Changes
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="integrations" className="pt-6 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Key className="w-5 h-5" />
                      Integrations
                    </CardTitle>
                    <CardDescription>Manage your connected services and API keys</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <IntegrationCard
                        name="GitHub"
                        description="Connected via OAuth"
                        icon={Github}
                        status="connected"
                        onDisconnect={() => handleDangerAction('disconnect GitHub')}
                      />
                      <IntegrationCard
                        name="OpenRouter"
                        description="API key for AI models"
                        icon={Key}
                        status="configured"
                        onConfigure={() => {}}
                      />
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-4">
                      <h4 className="font-medium">API Keys</h4>
                      <div className="space-y-2">
                        <Label htmlFor="openrouterKey">OpenRouter API Key</Label>
                        <Input id="openrouterKey" type="password" placeholder="sk-or-..." />
                        <p className="text-sm text-muted-foreground">Get your API key from <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="underline">OpenRouter</a></p>
                      </div>
                    </div>
                    
                    <Button onClick={() => handleSave('Integrations')} disabled={saving} className="gap-2">
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      Save Changes
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="danger" className="pt-6 space-y-6">
                <Card className="border-destructive/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-destructive">
                      <Trash2 className="w-5 h-5" />
                      Danger Zone
                    </CardTitle>
                    <CardDescription>Irreversible and destructive actions</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4 p-4 rounded-lg border border-destructive/20 bg-destructive/5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Delete Account</h4>
                          <p className="text-sm text-muted-foreground">Permanently delete your account and all associated data</p>
                        </div>
                        <Button variant="destructive" onClick={() => handleDangerAction('delete account')} disabled={saving}>
                          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete Account'}
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-4 p-4 rounded-lg border border-destructive/20 bg-destructive/5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Clear All Data</h4>
                          <p className="text-sm text-muted-foreground">Remove all analyses, reviews, and generated documents</p>
                        </div>
                        <Button variant="destructive" onClick={() => handleDangerAction('clear all data')} disabled={saving}>
                          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Clear Data'}
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-4 p-4 rounded-lg border border-destructive/20 bg-destructive/5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Revoke GitHub Access</h4>
                          <p className="text-sm text-muted-foreground">Disconnect your GitHub account and revoke OAuth token</p>
                        </div>
                        <Button variant="destructive" onClick={() => handleDangerAction('revoke GitHub access')} disabled={saving}>
                          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Revoke Access'}
                        </Button>
                      </div>
                    </div>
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

function SettingToggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="font-medium">{label}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

function IntegrationCard({ name, description, icon: Icon, status, onDisconnect, onConfigure }: { 
  name: string; 
  description: string; 
  icon: React.ComponentType<{ className?: string }>
  status: 'connected' | 'configured' | 'disconnected'
  onDisconnect?: () => void
  onConfigure?: () => void
}) {
  const statusConfig = {
    connected: { color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', label: 'Connected' },
    configured: { color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', label: 'Configured' },
    disconnected: { color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400', label: 'Not Connected' },
  }

  const config = statusConfig[status]

  return (
    <div className="flex items-center justify-between p-4 rounded-lg border border-border/50">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div>
          <p className="font-medium">{name}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="outline" className={config.color}>{config.label}</Badge>
        {status === 'connected' && onDisconnect && (
          <Button variant="ghost" size="icon" onClick={onDisconnect}>
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
        {status === 'configured' && onConfigure && (
          <Button variant="outline" size="sm" onClick={onConfigure}>Configure</Button>
        )}
      </div>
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
        <SidebarLink href="/docs">Documentation</SidebarLink>
        <SidebarLink href="/settings" active>Settings</SidebarLink>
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