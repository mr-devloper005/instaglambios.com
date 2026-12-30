import Link from 'next/link'
import { ArrowRight, Clock3 } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { CATEGORY_OPTIONS, isValidCategory, normalizeCategory } from '@/lib/categories'
import { EditableImage } from '@/editable/components/EditableImage'
import { Chip } from '@/editable/sections/PageSections'
import { editableDesignContract as dc, editablePalette as pal } from '@/editable/layouts/design-contract'

export function getPostContent(post?: SitePost | null) {
  return post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
}

const isImageUrl = (value: unknown): value is string => typeof value === 'string' && /^(https?:\/\/|\/(?!\/))/i.test(value.trim())

/** Every usable image on a post, in display order, without duplicates. */
export function getEditablePostImages(post?: SitePost | null): string[] {
  const content = getPostContent(post)
  const media = Array.isArray(post?.media) ? post.media.map((item) => item?.url) : []
  const images = Array.isArray(content.images) ? content.images : []
  const single = ['image', 'featuredImage', 'thumbnail', 'avatar', 'logo'].map((key) => content[key])
  return Array.from(new Set([...media, ...images, ...single].filter(isImageUrl).map((url) => url.trim())))
}

export function getEditablePostImage(post?: SitePost | null) {
  return getEditablePostImages(post)[0] || '/placeholder.svg?height=900&width=1400'
}

/** First non-empty text value among the given content keys. */
export function getPostField(post: SitePost, keys: string[]) {
  const content = getPostContent(post)
  for (const key of keys) {
    const value = content[key]
    if (typeof value === 'string' && value.trim()) return toPlainText(value)
  }
  return ''
}

// Reduce any content payload — rich HTML, entity-encoded HTML, or already-plain text — to
// a clean plain-text card summary. Card excerpts must never show raw markup regardless of
// what the content API sends. Two tag-strip passes (before + after entity decode) also catch
// entity-encoded markup like &lt;p&gt;.
export function toPlainText(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value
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
}

export function getEditableExcerpt(post?: SitePost | null, limit = 150) {
  const content = post?.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
  const raw =
    (typeof content.description === 'string' && content.description) ||
    (typeof content.summary === 'string' && content.summary) ||
    (typeof post?.summary === 'string' && post.summary) ||
    (typeof content.body === 'string' && content.body) ||
    (typeof content.excerpt === 'string' && content.excerpt) ||
    ''
  const clean = toPlainText(raw)
  return clean.length > limit ? `${clean.slice(0, limit).trim()}...` : clean
}

/** Category as published, or '' when the post has none. */
export function getPostCategory(post?: SitePost | null) {
  const category = getPostContent(post).category
  if (typeof category !== 'string' || !category.trim()) return ''
  const slug = normalizeCategory(category)
  return CATEGORY_OPTIONS.find((item) => item.slug === slug)?.name || category.trim()
}

export function getEditableCategory(post?: SitePost | null) {
  return getPostCategory(post) || post?.tags?.[0] || 'Featured'
}

/** Archive link for a category, only when the archive can filter by it. */
export function categoryHref(task: TaskKey, category: string) {
  return category && isValidCategory(category) ? `${taskRoute(task)}?category=${normalizeCategory(category)}` : undefined
}

export function taskRoute(task: TaskKey) {
  return SITE_CONFIG.tasks.find((item) => item.key === task)?.route || `/${task}`
}

export function postHref(task: TaskKey, post: SitePost, route = taskRoute(task)) {
  return `${route}/${encodeURIComponent(post.slug)}`
}

/** Image-led card: picture, category, title, excerpt. */
export function PostCard({ post, task }: { post: SitePost; task: TaskKey }) {
  const href = postHref(task, post)
  const category = getPostCategory(post)
  const excerpt = getEditableExcerpt(post, 120)
  return (
    <article className="group flex min-w-0 flex-col">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block aspect-[4/3] overflow-hidden bg-[#eef1f1]">
        <EditableImage src={getEditablePostImage(post)} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
      </Link>
      {category ? <div className="mt-4"><Chip href={categoryHref(task, category)}>{category}</Chip></div> : null}
      <h3 className="mt-3 text-[17px] font-bold uppercase leading-snug">
        <Link href={href} className="line-clamp-3 break-words transition hover:text-[var(--slot4-accent)]">{post.title}</Link>
      </h3>
      {excerpt ? <p className="mt-2 line-clamp-2 break-words text-sm leading-6 text-[var(--slot4-muted-text)]">{excerpt}</p> : null}
    </article>
  )
}

/** Person or brand card: portrait, name, role. */
export function ProfileCard({ post }: { post: SitePost }) {
  const role = getPostField(post, ['role', 'designation', 'company', 'location']) || getPostCategory(post)
  return (
    <Link href={postHref('profile', post)} className="group flex min-w-0 items-center gap-4 border border-[#e6e6e6] p-4 transition hover:border-[var(--slot4-accent)]">
      <span className="h-20 w-20 shrink-0 overflow-hidden bg-[#eef1f1]">
        <EditableImage src={getEditablePostImage(post)} alt="" className="h-full w-full object-cover" />
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 break-words text-base font-bold leading-snug transition group-hover:text-[var(--slot4-accent)]">{post.title}</span>
        {role ? <span className="mt-1 line-clamp-1 text-sm text-[var(--slot4-muted-text)]">{role}</span> : null}
      </span>
    </Link>
  )
}

export function TaskPostGrid({ posts, task }: { posts: SitePost[]; task: TaskKey }) {
  return (
    <div className={task === 'profile' ? 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3' : 'grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3'}>
      {posts.map((post) => task === 'profile' ? <ProfileCard key={post.id || post.slug} post={post} /> : <PostCard key={post.id || post.slug} post={post} task={task} />)}
    </div>
  )
}

export function EditorialFeatureCard({ post, href, label = 'Featured read' }: { post: SitePost; href: string; label?: string }) {
  return (
    <Link href={href} className={`group block min-w-0 overflow-hidden ${dc.surface.dark} ${dc.motion.lift}`}>
      <div className="relative min-h-[520px] p-6 sm:p-8 lg:min-h-[620px]">
        <img src={getEditablePostImage(post)} alt={post.title} className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(24,20,17,0.1),rgba(24,20,17,0.86))]" />
        <div className="relative z-10 flex h-full min-h-[460px] flex-col justify-end lg:min-h-[560px]">
          <span className={`${dc.type.eyebrow} ${pal.accentSoftText}`}>{label}</span>
          <h3 className="mt-5 max-w-3xl text-4xl font-black leading-[0.95] tracking-[-0.07em] sm:text-5xl lg:text-6xl">{post.title}</h3>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-white/75 sm:text-base">{getEditableExcerpt(post, 190)}</p>
          <span className={`mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold ${pal.panelText}`}>
            Read story <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export function RailPostCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className={`group ${dc.layout.minRailCard} block overflow-hidden ${dc.surface.card} ${dc.motion.lift}`}>
      <div className={`${dc.media.frame} ${dc.media.ratio}`}>
        <img src={getEditablePostImage(post)} alt={post.title} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <span className={`absolute left-4 top-4 rounded-full ${pal.darkBg} px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-white`}>No. {String(index + 1).padStart(2, '0')}</span>
      </div>
      <div className="p-5">
        <p className={`${dc.type.eyebrow} ${pal.accentText}`}>{getEditableCategory(post)}</p>
        <h3 className={`mt-3 line-clamp-3 text-2xl font-black leading-tight tracking-[-0.05em] ${pal.panelText}`}>{post.title}</h3>
        <p className={`mt-3 line-clamp-3 text-sm leading-7 ${pal.softMutedText}`}>{getEditableExcerpt(post, 135)}</p>
      </div>
    </Link>
  )
}

export function CompactIndexCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className={`group block min-w-0 ${dc.surface.soft} p-5 ${dc.motion.lift}`}>
      <div className="flex items-start gap-4">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${pal.darkBg} text-xs font-black text-white`}>{index + 1}</span>
        <div className="min-w-0">
          <p className={`flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] ${pal.accentText}`}><Clock3 className="h-3.5 w-3.5" /> {getEditableCategory(post)}</p>
          <h3 className={`mt-2 line-clamp-2 text-xl font-black leading-tight tracking-[-0.04em] ${pal.panelText}`}>{post.title}</h3>
          <p className={`mt-2 line-clamp-2 text-sm leading-6 ${pal.softMutedText}`}>{getEditableExcerpt(post, 105)}</p>
        </div>
      </div>
    </Link>
  )
}

export function ArticleListCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  return (
    <Link href={href} className={`group grid min-w-0 gap-5 overflow-hidden ${dc.surface.card} p-4 ${dc.motion.lift} sm:grid-cols-[220px_minmax(0,1fr)]`}>
      <div className={`${dc.media.frame} aspect-[16/12] sm:aspect-auto sm:min-h-[190px]`}>
        <img src={getEditablePostImage(post)} alt={post.title} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
      </div>
      <div className="min-w-0 p-2 sm:py-4 sm:pr-5">
        <p className={`${dc.type.eyebrow} ${pal.accentText}`}>Read {String(index + 1).padStart(2, '0')}</p>
        <h2 className={`mt-3 line-clamp-3 text-2xl font-black leading-tight tracking-[-0.05em] ${pal.panelText} sm:text-3xl`}>{post.title}</h2>
        <p className={`mt-4 line-clamp-3 text-sm leading-7 ${pal.softMutedText}`}>{getEditableExcerpt(post, 180)}</p>
        <span className={`mt-5 inline-flex items-center gap-2 text-sm font-black ${pal.panelText}`}>Open article <ArrowRight className="h-4 w-4" /></span>
      </div>
    </Link>
  )
}
