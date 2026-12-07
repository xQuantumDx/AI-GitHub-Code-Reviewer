import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Dashboard } from '@/features/dashboard/Dashboard'

export default async function HomePage() {
  const session = await auth()
  
  if (!session?.user) {
    redirect('/login')
  }
  
  return <Dashboard />
}