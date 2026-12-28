import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import Tasks from './pages/Tasks'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitted, setSubmitted] = useState(0)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (loading) return <main className="card">Loading…</main>
  if (!session) return <AuthPage />
  return (
    <>
      <Dashboard key={submitted} email={session.user.email ?? ''} />
      <Tasks key={session.user.id} onSubmitted={() => setSubmitted((n) => n + 1)} />
    </>
  )
}
