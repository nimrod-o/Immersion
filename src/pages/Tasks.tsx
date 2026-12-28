import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type Task = {
  id: number
  content: { text: string; options: string[] }
  projects: { title: string; instructions: string; pay_cents: number }
}

export default function Tasks({ onSubmitted }: { onSubmitted: () => void }) {
  const [tasks, setTasks] = useState<Task[] | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    async function load() {
      const { data: auth } = await supabase.auth.getUser()
      if (!auth.user) return
      const [all, mine] = await Promise.all([
        supabase
          .from('tasks')
          .select('id, content, projects!inner(title, instructions, pay_cents)')
          .eq('projects.task_type', 'text')
          .eq('projects.is_open', true)
          .order('id'),
        supabase.from('submissions').select('task_id').eq('user_id', auth.user.id),
      ])
      const error = all.error ?? mine.error
      if (error) return setMessage(error.message)
      const done = new Set(mine.data?.map((s) => s.task_id))
      setTasks((all.data as unknown as Task[]).filter((t) => !done.has(t.id)))
    }
    load()
  }, [])

  async function submit(taskId: number, choice: string) {
    setBusy(true)
    setMessage('')
    const { error } = await supabase
      .from('submissions')
      .insert({ task_id: taskId, answer: { choice } })
    if (error) setMessage(error.message)
    else {
      setTasks((list) => list?.filter((t) => t.id !== taskId) ?? null)
      onSubmitted()
    }
    setBusy(false)
  }

  const task = tasks?.[0]

  return (
    <section className="card">
      {task ? (
        <>
          <h2>{task.projects.title}</h2>
          <p>{task.projects.instructions} Pays KSh {(task.projects.pay_cents / 100).toFixed(2)}.</p>
          <blockquote>{task.content.text}</blockquote>
          <div style={{ display: 'grid', gap: '.5rem' }}>
            {task.content.options.map((o) => (
              <button key={o} disabled={busy} onClick={() => submit(task.id, o)}>{o}</button>
            ))}
          </div>
        </>
      ) : (
        <p>{tasks ? 'No tasks left. Check back later.' : 'Loading tasks…'}</p>
      )}
      {message && <p role="alert">{message}</p>}
    </section>
  )
}
