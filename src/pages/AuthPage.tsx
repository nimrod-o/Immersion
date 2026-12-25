import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

export default function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    const { data, error } = isSignUp
      ? await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        })
      : await supabase.auth.signInWithPassword({ email, password })
    if (error) setMessage(error.message)
    else if (isSignUp && !data.session) setMessage('Check your email to confirm your account.')
    setBusy(false)
  }

  return (
    <main className="card">
      <h1>Immersion</h1>
      <p>{isSignUp ? 'Create your account to start earning.' : 'Log in to your tasks.'}</p>
      <form onSubmit={handleSubmit}>
        <label>
          Email
          <input type="email" required autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Password
          <input type="password" required minLength={8}
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button disabled={busy}>{isSignUp ? 'Create account' : 'Log in'}</button>
      </form>
      {message && <p role="status">{message}</p>}
      <button className="link" onClick={() => { setIsSignUp(!isSignUp); setMessage('') }}>
        {isSignUp ? 'I already have an account' : 'Create a new account'}
      </button>
    </main>
  )
}
