import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { TaskKey } from '@/lib/site-config'
import { normalizeCategory } from '@/lib/categories'
import { Chip, SectionHeading, SummaryLayout, pageTitleClass, primaryButtonClass, secondaryButtonClass, sheetInset } from '@/editable/sections/PageSections'
import { TaskPostGrid, categoryHref, getEditableExcerpt, getEditablePostImage, getEditablePostImages, getPostCategory, postHref, taskRoute } from '@/editable/cards/PostCards'
import { EditableImage } from '@/editable/components/EditableImage'
import { EditableSummaryNav, type SummaryItem } from '@/editable/components/EditableSummaryNav'
import { taskNavLabel } from '@/editable/content/global.content'
import { pagesContent } from '@/editable/content/pages.content'

/** Published posts of one enabled section, straight from the site feed. */
export type HomeTaskPosts = { task: TaskKey; posts: SitePost[]; total: number }

type HomeProps = { sections: HomeTaskPosts[] }

const allEntries = (sections: HomeTaskPosts[]) => sections.flatMap(({ task, posts }) => posts.map((post) => ({ task, post })))

/** The first post leads the page; the banner shows the next one that has a picture. */
function pickLead(sections: HomeTaskPosts[]) {
  const entries = allEntries(sections)
  const pictured = entries.filter(({ post }) => getEditablePostImages(post).length)
  const lead = pictured[0] || entries[0]
  return { lead, banner: pictured.find((entry) => entry !== lead && entry.task === lead?.task) || pictured[0] }
}

/* ─── Banner: a recent picture, linked to its post ───────────────────────── */
export function EditableHomeHero({ sections }: HomeProps) {
  const { banner } = pickLead(sections)
  if (!banner) return null
  return (
    <section className={`pt-8 lg:pt-11 ${sheetInset}`}>
      <Link href={postHref(banner.task, banner.post)} className="group relative block aspect-[16/9] overflow-hidden bg-[#eef1f1] sm:aspect-[3.67/1]">
        <EditableImage src={getEditablePostImage(banner.post)} alt="" eager className="h-full w-full object-cover" />
        <span className="absolute bottom-0 left-0 max-w-[90%] truncate bg-white px-4 py-2.5 text-sm font-medium transition group-hover:text-[var(--slot4-accent)]">{banner.post.title}</span>
      </Link>
    </section>
  )
}

/* ─── Summary column + lead post ─────────────────────────────────────────── */
export function EditableMagazineSplit({ sections }: HomeProps) {
  const { lead } = pickLead(sections)
  const categories = homeCategories(sections)

  if (!lead) return <EmptyHome sections={sections} />

  const { task, post } = lead
  const href = postHref(task, post)
  const category = getPostCategory(post)
  const items: SummaryItem[] = [
    { id: 'latest', label: 'Latest post' },
    ...sections.filter(({ posts }) => posts.length).map((section) => ({ id: `latest-${section.task}`, label: taskNavLabel(section.task) })),
    ...(categories.length ? [{ id: 'categories', label: 'Categories' }] : []),
  ]

  return (
    <section className={`pb-14 pt-10 lg:pt-12 ${sheetInset}`}>
      <SummaryLayout aside={<EditableSummaryNav items={items} />}>
        <article id="latest">
          <Chip href={category ? categoryHref(task, category) : taskRoute(task)}>{category || taskNavLabel(task)}</Chip>
          <h2 className={`mt-7 break-words ${pageTitleClass}`}><Link href={href} className="transition hover:text-[var(--slot4-accent)]">{post.title}</Link></h2>
          <p className="mt-6 break-words text-[15px] leading-7 text-[#3a3a3a]">{getEditableExcerpt(post, 260)}</p>
          <Link href={href} tabIndex={-1} aria-hidden="true" className="mt-6 block aspect-[16/10] overflow-hidden bg-[#eef1f1]">
            <EditableImage src={getEditablePostImage(post)} alt="" eager className="h-full w-full object-cover" />
          </Link>
          <Link href={href} className={`mt-6 ${primaryButtonClass}`}>Read more <ArrowRight className="h-4 w-4" /></Link>
        </article>
      </SummaryLayout>
    </section>
  )
}

/** Shown while the feed has no published posts. */
function EmptyHome({ sections }: HomeProps) {
  const { hero, intro } = pagesContent.home
  return (
    <section className={`py-10 lg:py-14 ${sheetInset}`}>
      <SummaryLayout
        aside={
          <nav aria-label="Sections">
            <p className="mb-5 text-base font-bold uppercase text-[var(--slot4-accent)]">Sections</p>
            <ul className="grid gap-1">
              {sections.map(({ task }) => (
                <li key={task}><Link href={taskRoute(task)} className="inline-block py-1 text-[15px] font-medium text-[#767676] hover:text-[var(--slot4-accent)]">{taskNavLabel(task)}</Link></li>
              ))}
            </ul>
          </nav>
        }
      >
        <Chip>{hero.badge}</Chip>
        <h2 className={`mt-7 ${pageTitleClass}`}>{hero.title.join(' ')}</h2>
        {intro.paragraphs.map((paragraph) => <p key={paragraph} className="mt-6 text-[15px] leading-7 text-[#3a3a3a]">{paragraph}</p>)}
        <div className="mt-8 border border-[#e6e6e6] bg-[#f7f8f8] p-6">
          <p className="font-bold">No posts published yet</p>
          <p className="mt-1 text-sm leading-6 text-[var(--slot4-muted-text)]">New images and profiles appear here as soon as they are published.</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/contact" className={primaryButtonClass}>Contact us</Link>
          <Link href="/about" className={secondaryButtonClass}>About the site</Link>
        </div>
      </SummaryLayout>
    </section>
  )
}

function homeCategories(sections: HomeTaskPosts[]) {
  const found = new Map<string, { name: string; href: string }>()
  for (const { task, post } of allEntries(sections)) {
    const name = getPostCategory(post)
    const href = categoryHref(task, name)
    const key = `${task}:${normalizeCategory(name)}`
    if (href && !found.has(key)) found.set(key, { name: `${name} ${taskNavLabel(task).toLowerCase()}`, href })
  }
  return Array.from(found.values()).sort((a, b) => a.name.localeCompare(b.name))
}

/* ─── One grid per section, then the categories in use ───────────────────── */
export function EditableTimeCollections({ sections }: HomeProps) {
  const categories = homeCategories(sections)
  return (
    <>
      {sections.filter(({ posts }) => posts.length).map(({ task, posts, total }) => (
        <section key={task} id={`latest-${task}`} className={`pb-16 ${sheetInset}`}>
          <SectionHeading title={taskNavLabel(task)} href={taskRoute(task)} linkLabel="View all" note={total > posts.length ? `${posts.length} of ${total}` : undefined} />
          <TaskPostGrid posts={posts} task={task} />
        </section>
      ))}
      {categories.length ? (
        <section id="categories" className={`pb-16 ${sheetInset}`}>
          <SectionHeading title="Categories" />
          <div className="flex flex-wrap gap-2.5">
            {categories.map((category) => <Chip key={category.href} href={category.href}>{category.name}</Chip>)}
          </div>
        </section>
      ) : null}
    </>
  )
}
