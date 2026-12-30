import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { slot4BrandConfig } from '@/editable/theme/brand.config'

const taskNavLabels: Record<TaskKey, string> = {
  article: 'Articles',
  listing: 'Listings',
  classified: 'Classifieds',
  image: 'Images',
  profile: 'Profiles',
  sbm: 'Bookmarks',
  pdf: 'Documents',
}

export const taskNavLabel = (task: TaskKey) => taskNavLabels[task]

// Navigation follows the sections enabled in tasks.config.ts, so it never links
// to a section this site does not publish.
const taskLinks = SITE_CONFIG.tasks
  .filter((task) => task.enabled)
  .map((task) => ({ label: taskNavLabels[task.key], href: task.route }))

export const globalContent = {
  site: {
    name: slot4BrandConfig.siteName,
    tagline: slot4BrandConfig.tagline,
    domain: slot4BrandConfig.domain,
    baseUrl: slot4BrandConfig.baseUrl,
  },
  nav: {
    primaryLinks: [
      { label: 'Home', href: '/' },
      ...taskLinks,
      { label: 'Search', href: '/search' },
      { label: 'About', href: '/about' },
      { label: 'Contact Us', href: '/contact' },
    ],
  },
  footer: {
    columns: [
      { title: 'Explore', links: [{ label: 'Home', href: '/' }, ...taskLinks, { label: 'Search', href: '/search' }] },
      { title: 'Site', links: [{ label: 'About', href: '/about' }, { label: 'Contact us', href: '/contact' }] },
      { title: 'Account', links: [{ label: 'Login', href: '/login' }, { label: 'Sign up', href: '/signup' }, { label: 'Write a draft', href: '/create' }] },
    ],
  },
}
