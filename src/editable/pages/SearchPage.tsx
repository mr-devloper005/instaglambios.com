import type { Metadata } from 'next'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { fetchSiteFeed } from '@/lib/site-connector'
import { getPostTaskKey } from '@/lib/task-data'
import { getMockPostsForTask } from '@/lib/mock-posts'
import { SITE_CONFIG } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { PostCard, ProfileCard, getPostCategory } from '@/editable/cards/PostCards'
import { SummaryLayout, pageTitleClass, primaryButtonClass, sheetInset } from '@/editable/sections/PageSections'
import { taskNavLabel } from '@/editable/content/global.content'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { pagesContent } from '@/editable/content/pages.content'

export const revalidate = 3

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/search',
    title: pagesContent.search.metadata.title,
    description: pagesContent.search.metadata.description,
  })
}

const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ')
const compactText = (value: unknown) => typeof value === 'string' ? stripHtml(value).replace(/\s+/g, ' ').trim().toLowerCase() : ''
const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const matches = (post: SitePost, query: string, category: string, task: string) => {
  const content = getContent(post)
  const typeText = compactText(content.type)
  if (typeText === 'comment') return false
  const derivedTask = getPostTaskKey(post) || typeText
  if (task && derivedTask !== task) return false
  if (category && normalizeCategory(getPostCategory(post)) !== category) return false
  if (!query) return true
  return [post.title, post.summary, content.description, content.body, content.excerpt, content.category, Array.isArray(post.tags) ? post.tags.join(' ') : '']
    .some((value) => compactText(value).includes(query))
}

const inputClass = 'h-11 w-full min-w-0 border border-[#dcdcdc] bg-white px-3 text-sm outline-none focus:border-[var(--slot4-accent)]'

export default async function SearchPage({ searchParams }: { searchParams?: Promise<{ q?: string; category?: string; task?: string; master?: string }> }) {
  const resolved = (await searchParams) || {}
  const query = (resolved.q || '').trim()
  const normalized = query.toLowerCase()
  const category = resolved.category?.trim() ? normalizeCategory(resolved.category) : ''
  const task = (resolved.task || '').trim().toLowerCase()
  const useMaster = resolved.master !== '0'
  const feed = await fetchSiteFeed(useMaster ? 1000 : 300, useMaster ? { fresh: true, category: category || undefined, task: task || undefined } : undefined)
  const enabledTasks = SITE_CONFIG.tasks.filter((item) => item.enabled)
  const allowedTasks = new Set<string>(enabledTasks.map((item) => item.key))
  const allPosts = feed?.posts?.length ? feed.posts : useMaster ? [] : SITE_CONFIG.tasks.filter((item) => item.enabled).flatMap((item) => getMockPostsForTask(item.key))
  const posts = allPosts.filter((post) => { const key = getPostTaskKey(post); return key && allowedTasks.has(key) })
  const results = posts.filter((post) => matches(post, normalized, category, task)).slice(0, normalized ? 80 : 36)

  return (
    <EditableSiteShell>
      <main className={`pb-16 pt-10 lg:pt-14 ${sheetInset}`}>
        <SummaryLayout
          wide
          aside={
            <form action="/search" className="grid gap-4">
              <p className="text-base font-bold uppercase text-[var(--slot4-accent)]">Refine</p>
              <label className="grid gap-1.5 text-sm font-medium">Keyword
                <input name="q" type="search" defaultValue={query} placeholder={pagesContent.search.hero.placeholder} className={inputClass} />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">Category
                <select name="category" defaultValue={category} className={inputClass}>
                  <option value="">All categories</option>
                  {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                </select>
              </label>
              <label className="grid gap-1.5 text-sm font-medium">Section
                <select name="task" defaultValue={task} className={inputClass}>
                  <option value="">All sections</option>
                  {enabledTasks.map((item) => <option key={item.key} value={item.key}>{taskNavLabel(item.key)}</option>)}
                </select>
              </label>
              <button type="submit" className={primaryButtonClass}><Search className="h-4 w-4" /> Search</button>
            </form>
          }
        >
          <h1 className={`break-words ${pageTitleClass}`}>{query ? `Results for “${query}”` : pagesContent.search.hero.title}</h1>
          <p className="mt-4 text-[15px] text-[var(--slot4-muted-text)]">{results.length} {results.length === 1 ? 'result' : 'results'}</p>
          {results.length ? (
            <div className="mt-8 grid items-start gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((post) => {
                const key = getPostTaskKey(post)
                return key === 'profile' || !key ? <ProfileCard key={post.id || post.slug} post={post} /> : <PostCard key={post.id || post.slug} post={post} task={key} />
              })}
            </div>
          ) : (
            <div className="mt-8 border border-[#e6e6e6] bg-[#f7f8f8] p-6">
              <p className="text-lg font-bold">No matching posts</p>
              <p className="mt-1 text-sm leading-6 text-[var(--slot4-muted-text)]">Try another keyword, or clear the category and section.</p>
              <Link href="/search" className={`mt-5 ${primaryButtonClass}`}>Clear search</Link>
            </div>
          )}
        </SummaryLayout>
      </main>
    </EditableSiteShell>
  )
}
