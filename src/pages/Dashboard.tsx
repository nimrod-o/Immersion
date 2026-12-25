import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type Row = { status: string; pay_cents: number }

export default function Dashboard({ email }: { email: string }) {
  const [rows, setRows] = useState<Row[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      const { data: auth } = await supabase.auth.getUser()
      if (!auth.user) return
      const { data, error } = await supabase
        .from('submissions')
        .select('status, pay_cents')
        .eq('user_id', auth.user.id)
      if (error) setError(error.message)
      else setRows(data)
    }
    load()
  }, [])

  const total = (status: string) =>
    rows.filter((r) => r.status === status).reduce((sum, r) => sum + r.pay_cents, 0) / 100

  return (
    <main className="card">
      <h1>Your dashboard</h1>
      <p>{email}</p>
      {error && <p role="alert">{error}</p>}
      <dl>
        <dt>Tasks submitted</dt><dd>{rows.length}</dd>
        <dt>Awaiting review</dt><dd>KSh {total('pending').toFixed(2)}</dd>
        <dt>Approved earnings</dt><dd>KSh {total('approved').toFixed(2)}</dd>
      </dl>
      <button onClick={() => supabase.auth.signOut()}>Log out</button>
    </main>
  )
}
