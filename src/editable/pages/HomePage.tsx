import type { Metadata } from 'next'
import { SchemaJsonLd } from '@/components/seo/schema-jsonld'
import { SITE_CONFIG } from '@/lib/site-config'
import { buildPageMetadata } from '@/lib/seo'
import { fetchPaginatedTaskPosts } from '@/lib/task-data'
import { pagesContent } from '@/editable/content/pages.content'
import {
  EditableHomeHero,
  EditableMagazineSplit,
  EditableTimeCollections,
  type HomeTaskPosts,
} from '@/editable/sections/HomeSections'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { Ads } from '@/lib/ads'
export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/',
    title: pagesContent.home.metadata.title,
    description: pagesContent.home.metadata.description,
    openGraphTitle: pagesContent.home.metadata.openGraphTitle,
    openGraphDescription: pagesContent.home.metadata.openGraphDescription,
    image: SITE_CONFIG.defaultOgImage,
    keywords: [...pagesContent.home.metadata.keywords],
  })
}

const POSTS_PER_SECTION = 24

// Every enabled section is fetched on its own, so a busy section can never push
// another one off the homepage.
async function fetchHomeSections(): Promise<HomeTaskPosts[]> {
  const tasks = SITE_CONFIG.tasks.filter((task) => task.enabled)
  return Promise.all(
    tasks.map(async ({ key }) => {
      const { posts, pagination } = await fetchPaginatedTaskPosts(key, { limit: POSTS_PER_SECTION })
      const unique = Array.from(new Map(posts.filter((post) => post.slug).map((post) => [post.slug, post])).values())
      return { task: key, posts: unique, total: pagination.total }
    })
  )
}

export default async function HomePage() {
  const sections = await fetchHomeSections()
  const baseUrl = SITE_CONFIG.baseUrl.replace(/\/$/, '')

  return (
    <EditableSiteShell>
      <main>
        <SchemaJsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: SITE_CONFIG.name,
            url: baseUrl,
            potentialAction: {
              '@type': 'SearchAction',
              target: `${baseUrl}/search?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          }}
        />

        <h1 className="sr-only">{SITE_CONFIG.name}: {pagesContent.home.hero.title.join(' ')}</h1>

        <EditableHomeHero sections={sections} />
        <Ads slot="header" showLabel eager className="mx-auto mt-8 w-full" />
        <EditableMagazineSplit sections={sections} />
        <EditableTimeCollections sections={sections} />
        <Ads slot="sidebar" showLabel className="mx-auto mb-14 w-full" />
      </main>
    </EditableSiteShell>
  )
}
