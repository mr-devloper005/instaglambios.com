import Link from 'next/link'
import { ArrowUpRight, BriefcaseBusiness, Download, FileText, Globe, MapPin, Phone } from 'lucide-react'
import { buildTaskMetadata } from '@/lib/seo'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { fetchPaginatedTaskPosts } from '@/lib/task-data'
import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import type { SiteFeedPagination, SitePost } from '@/lib/site-connector'
import { taskPageMetadata } from '@/config/site.content'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { taskThemeStyle } from '@/editable/theme/task-themes'
import { SummaryLayout, pageTitleClass, primaryButtonClass, secondaryButtonClass, sheetInset } from '@/editable/sections/PageSections'
import { PostCard, ProfileCard, getPostCategory, postHref } from '@/editable/cards/PostCards'
import { taskNavLabel } from '@/editable/content/global.content'

export const revalidate = 3

export const taskMetadata = (task: TaskKey, path: string) =>
  buildTaskMetadata(task, {
    path,
    title: taskPageMetadata[task]?.title,
    description: taskPageMetadata[task]?.description,
  })

const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const asText = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const image = asText(content.image) || asText(content.featuredImage) || asText(content.thumbnail)
  const logo = asText(content.logo)
  return [...media, ...images, ...(isUrl(image) ? [image] : []), ...(isUrl(logo) ? [logo] : [])].filter(Boolean).slice(0, 8)
}

const getCategory = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback
// Reduce any content payload — rich HTML, entity-encoded HTML, or plain text — to a clean
// plain-text card summary. Two tag-strip passes (before + after entity decode) also catch
// entity-encoded markup like &lt;p&gt; so category/archive cards never show raw markup.
const stripHtml = (value: string) => value
  .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/&quot;/gi, '"')
  .replace(/&#0?39;|&apos;/gi, "'")
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
const getSummary = (post: SitePost) => stripHtml(post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || asText(getContent(post).body))
const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}
const cleanDomain = (value: string) => value.replace(/^https?:\/\//, '').replace(/\/$/, '')

function pageHref(basePath: string, category: string, page: number) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

const taskGrid: Record<TaskKey, string> = {
  article: 'grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3',
  listing: 'grid gap-5 xl:grid-cols-2',
  classified: 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3',
  image: 'grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3',
  sbm: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  pdf: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  profile: 'grid gap-5 sm:grid-cols-2',
}

// Shared premium surface: hairline border, soft radius, smooth lift on hover.
const cardBase = 'group block rounded-[var(--tk-radius)] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition duration-500 hover:border-[var(--tk-accent)]'

export async function EditableTaskArchiveRoute({
  task,
  searchParams,
  basePath,
}: {
  task: TaskKey
  searchParams?: Promise<{ category?: string; page?: string }>
  basePath?: string
}) {
  const resolved = (await searchParams) || {}
  const page = Math.max(1, Math.floor(Number(resolved.page) || 1))
  const category = resolved.category ? normalizeCategory(resolved.category) : 'all'
  const taskConfig = getTaskConfig(task)
  const [{ posts, pagination }, recent] = await Promise.all([
    fetchPaginatedTaskPosts(task, { page, limit: 24, category }),
    fetchPaginatedTaskPosts(task, { limit: 100 }),
  ])
  // Only offer categories that have published posts.
  const categories = Array.from(new Set(recent.posts.map((post) => normalizeCategory(getPostCategory(post))).filter((slug) => CATEGORY_OPTIONS.some((item) => item.slug === slug))))
  return <TaskArchiveView task={task} posts={posts} pagination={pagination} category={category} categories={categories} basePath={basePath || taskConfig?.route || `/${task}`} />
}

export function TaskArchiveView({ task, posts, pagination, category, categories = [], basePath }: { task: TaskKey; posts: SitePost[]; pagination: SiteFeedPagination; category: string; categories?: string[]; basePath: string }) {
  const voice = taskPageVoices[task]
  const page = pagination.page || 1
  const label = taskNavLabel(task)
  const categoryName = (slug: string) => CATEGORY_OPTIONS.find((item) => item.slug === slug)?.name || slug
  // Keep the current filter visible even when nothing recent uses it.
  const filters = category !== 'all' && !categories.includes(category) ? [category, ...categories] : categories
  const filterOptions = ['all', ...filters.sort((a, b) => categoryName(a).localeCompare(categoryName(b)))]

  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className={`pb-16 pt-10 lg:pt-14 ${sheetInset}`}>
        <SummaryLayout
          wide
          aside={
            <nav aria-label="Categories" className="md:sticky md:top-[92px]">
              <p className="mb-4 text-base font-bold uppercase text-[var(--slot4-accent)] md:mb-7">Categories</p>
              <ul className="flex flex-wrap gap-x-5 gap-y-1 md:grid">
                {filterOptions.map((slug) => (
                  <li key={slug} className={slug === category ? 'md:mb-2 md:border-b md:border-[#e6e6e6]' : undefined}>
                    <Link
                      href={pageHref(basePath, slug, 1)}
                      aria-current={slug === category ? 'page' : undefined}
                      className={`inline-block text-[15px] font-medium transition ${slug === category ? '-mb-px border-b-2 border-[var(--slot4-accent)] pb-2 pt-1' : 'py-1 text-[#767676] hover:text-[var(--slot4-accent)]'}`}
                    >
                      {slug === 'all' ? `All ${label.toLowerCase()}` : categoryName(slug)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          }
        >
          <h1 className={pageTitleClass}>{category === 'all' ? voice.headline : `${categoryName(category)} ${label}`}</h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[#3a3a3a]">{voice.description}</p>

          <div className="mt-10">
            {posts.length ? (
              <div className={taskGrid[task]}>
                {posts.map((post, index) => <ArchivePostCard key={post.id || post.slug} post={post} task={task} index={index} />)}
              </div>
            ) : (
              <div className="border border-[#e6e6e6] bg-[#f7f8f8] p-6">
                <h2 className="text-lg font-bold">No {label.toLowerCase()} {category === 'all' ? 'published yet' : 'in this category'}</h2>
                <p className="mt-1 text-sm leading-6 text-[var(--slot4-muted-text)]">New posts appear here as soon as they are published.</p>
                <Link href={category === 'all' ? '/' : basePath} className={`mt-5 ${primaryButtonClass}`}>{category === 'all' ? 'Back to home' : `See all ${label.toLowerCase()}`}</Link>
              </div>
            )}

            {pagination.totalPages > 1 ? (
              <nav aria-label="Pages" className="mt-14 flex flex-wrap items-center gap-4 text-sm">
                {page > 1 ? <Link href={pageHref(basePath, category, page - 1)} className={secondaryButtonClass}>Previous</Link> : null}
                <span className="text-[var(--slot4-muted-text)]">Page {page} of {pagination.totalPages}</span>
                {pagination.hasNextPage ? <Link href={pageHref(basePath, category, page + 1)} className={secondaryButtonClass}>Next</Link> : null}
              </nav>
            ) : null}
          </div>
        </SummaryLayout>
      </main>
    </EditableSiteShell>
  )
}

function ArchivePostCard({ post, task, index }: { post: SitePost; task: TaskKey; index: number }) {
  // Always link to the section's own route: aliases such as /images and
  // /profiles have no detail pages of their own.
  const href = postHref(task, post)
  if (task === 'listing') return <ListingArchiveCard post={post} href={href} />
  if (task === 'classified') return <ClassifiedArchiveCard post={post} href={href} />
  if (task === 'sbm') return <BookmarkArchiveCard post={post} href={href} index={index} />
  if (task === 'pdf') return <PdfArchiveCard post={post} href={href} />
  if (task === 'profile') return <ProfileCard post={post} />
  return <PostCard post={post} task={task} />
}

function ListingArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const logo = getImages(post)[0]
  const location = getField(post, ['location', 'address', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const website = getField(post, ['website', 'url'])
  return (
    <Link href={href} className={`${cardBase} flex items-center gap-5 p-5 sm:p-6`}>
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[1rem] border border-[var(--tk-line)] bg-[var(--tk-raised)]">
        {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : <BriefcaseBusiness className="h-9 w-9 text-[var(--tk-muted)]" />}
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="editable-display truncate text-xl font-semibold tracking-[-0.02em]">{post.title}</h2>
        <p className="mt-2 line-clamp-1 text-sm leading-6 text-[var(--tk-muted)]">{getSummary(post)}</p>
        <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-[var(--tk-muted)]">
          {location ? <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> {location}</span> : null}
          {phone ? <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> {phone}</span> : null}
          {website ? <span className="inline-flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> Website</span> : null}
        </div>
      </div>
      <ArrowUpRight className="h-5 w-5 shrink-0 text-[var(--tk-muted)] transition group-hover:text-[var(--tk-accent)]" />
    </Link>
  )
}

function ClassifiedArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'type', 'availability'])
  return (
    <Link href={href} className={`${cardBase} flex flex-col p-6 sm:p-7`}>
      <div className="flex items-start justify-between gap-4">
        <span className="editable-display text-3xl font-semibold tracking-[-0.03em] text-[var(--tk-accent)]">{price || 'Open offer'}</span>
        {condition ? <span className="rounded-full bg-[var(--tk-accent-soft)] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--tk-accent)]">{condition}</span> : null}
      </div>
      <h2 className="editable-display mt-5 text-xl font-semibold leading-snug tracking-[-0.02em]">{post.title}</h2>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-[var(--tk-muted)]">{getSummary(post)}</p>
      <div className="mt-6 flex items-center justify-between border-t border-[var(--tk-line)] pt-4 text-xs font-medium text-[var(--tk-muted)]">
        <span className="inline-flex items-center gap-1.5">{location ? <><MapPin className="h-3.5 w-3.5" /> {location}</> : 'Details inside'}</span>
        <ArrowUpRight className="h-4 w-4 text-[var(--tk-accent)] transition group-hover:translate-x-0.5" />
      </div>
    </Link>
  )
}

function BookmarkArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <Link href={href} className={`${cardBase} flex gap-4 p-6`}>
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--tk-accent-soft)] text-[var(--tk-accent)]">
        <Globe className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--tk-muted)]">Saved · {String(index + 1).padStart(2, '0')}</span>
        <h2 className="editable-display mt-1.5 text-lg font-semibold leading-snug tracking-[-0.02em]">{post.title}</h2>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--tk-muted)]">{getSummary(post)}</p>
        {website ? <p className="mt-3 truncate text-xs font-medium text-[var(--tk-accent)]">{cleanDomain(website)}</p> : null}
      </div>
    </Link>
  )
}

function PdfArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const category = getCategory(post, 'Document')
  return (
    <Link href={href} className={`${cardBase} flex flex-col p-6 sm:p-7`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--tk-accent-soft)] text-[var(--tk-accent)]"><FileText className="h-6 w-6" /></div>
        <span className="rounded-full border border-[var(--tk-line)] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--tk-muted)]">{category}</span>
      </div>
      <h2 className="editable-display mt-6 text-xl font-semibold leading-snug tracking-[-0.02em]">{post.title}</h2>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-[var(--tk-muted)]">{getSummary(post)}</p>
      <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--tk-accent)]">Open document <Download className="h-4 w-4" /></span>
    </Link>
  )
}
