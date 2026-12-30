'use client'

import { FormEvent, useMemo, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { taskNavLabel } from '@/editable/content/global.content'
import { SummaryLayout, pageTitleClass, primaryButtonClass, secondaryButtonClass, sheetInset } from '@/editable/sections/PageSections'

type DraftPost = {
  id: string
  task: TaskKey
  title: string
  category: string
  summary: string
  url: string
  image: string
  body: string
  createdAt: string
}

const STORE_KEY = 'slot4:created-posts'

const fieldClass = 'w-full min-w-0 border border-[#dcdcdc] bg-white px-3 py-2.5 text-[15px] font-normal outline-none focus:border-[var(--slot4-accent)]'
const labelClass = 'grid gap-1.5 text-sm font-medium'

const saveDraft = (draft: DraftPost) => {
  try {
    const existing = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft, ...list].slice(0, 50)))
  } catch {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft]))
  }
}

export default function CreatePage() {
  const { session } = useEditableLocalAuthSession()
  const enabledTasks = useMemo(() => SITE_CONFIG.tasks.filter((task) => task.enabled), [])
  const [task, setTask] = useState<TaskKey>((enabledTasks[0]?.key || 'article') as TaskKey)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [summary, setSummary] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [body, setBody] = useState('')
  const [created, setCreated] = useState<DraftPost | null>(null)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: DraftPost = {
      id: `draft-${Date.now()}`,
      task,
      title: title.trim(),
      category: category.trim() || 'uncategorized',
      summary: summary.trim(),
      url: url.trim(),
      image: image.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    }
    saveDraft(draft)
    setCreated(draft)
    setTitle('')
    setCategory('')
    setSummary('')
    setUrl('')
    setImage('')
    setBody('')
  }

  const copy = session ? pagesContent.create.hero : pagesContent.create.locked

  return (
    <EditableSiteShell>
      <main className={`pb-16 pt-10 lg:pt-14 ${sheetInset}`}>
        <SummaryLayout aside={<p className="text-base font-bold uppercase text-[var(--slot4-accent)]">{copy.badge}</p>}>
          <h1 className={pageTitleClass}>{copy.title}</h1>
          <p className="mt-5 text-[15px] leading-7 text-[#3a3a3a]">{copy.description}</p>

          {!session ? (
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className={primaryButtonClass}>Login</Link>
              <Link href="/signup" className={secondaryButtonClass}>Sign up</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 grid gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={labelClass}>Section
                  <select className={fieldClass} value={task} onChange={(event) => setTask(event.target.value as TaskKey)}>
                    {enabledTasks.map((item) => <option key={item.key} value={item.key}>{taskNavLabel(item.key)}</option>)}
                  </select>
                </label>
                <label className={labelClass}>Category
                  <input className={fieldClass} value={category} onChange={(event) => setCategory(event.target.value)} />
                </label>
              </div>
              <label className={labelClass}>Title
                <input className={fieldClass} value={title} onChange={(event) => setTitle(event.target.value)} required />
              </label>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={labelClass}>Website link
                  <input type="url" className={fieldClass} value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" />
                </label>
                <label className={labelClass}>Image link
                  <input type="url" className={fieldClass} value={image} onChange={(event) => setImage(event.target.value)} placeholder="https://" />
                </label>
              </div>
              <label className={labelClass}>Short summary
                <textarea className={fieldClass} rows={3} value={summary} onChange={(event) => setSummary(event.target.value)} required />
              </label>
              <label className={labelClass}>Content
                <textarea className={fieldClass} rows={9} value={body} onChange={(event) => setBody(event.target.value)} required />
              </label>
              {created ? (
                <p role="status" className="flex items-start gap-2 bg-[var(--slot4-accent-soft)] p-4 text-sm"><CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--slot4-accent)]" /> {pagesContent.create.successTitle} “{created.title}”</p>
              ) : null}
              <button type="submit" className={`justify-self-start ${primaryButtonClass}`}>{pagesContent.create.submitLabel}</button>
            </form>
          )}
        </SummaryLayout>
      </main>
    </EditableSiteShell>
  )
}
