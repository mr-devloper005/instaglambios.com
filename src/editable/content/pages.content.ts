import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const pagesContent = {
  home: {
    metadata: {
      title: 'Images and profiles',
      description: `Browse the latest image posts and public profiles published on ${slot4BrandConfig.siteName}.`,
      openGraphTitle: 'Images and profiles',
      openGraphDescription: `The latest image posts and public profiles on ${slot4BrandConfig.siteName}.`,
      keywords: ['image sharing', 'image gallery', 'public profiles', 'photo posts'],
    },
    hero: {
      badge: 'Welcome',
      title: ['Pictures worth a look,', 'and the people behind them.'],
    },
    intro: {
      paragraphs: [
        `${slot4BrandConfig.siteName} publishes image posts and public profiles. Open any picture to read the story behind it, or visit a profile to see who someone is and how to reach them.`,
      ],
    },
  },
  about: {
    description: `${slot4BrandConfig.siteName} is a place to publish pictures and to introduce the people and businesses behind them.`,
    paragraphs: ['Every image post and every profile has its own page, with a summary beside it so you can jump to the part you need.'],
    values: [
      { title: 'Image posts', description: 'Each post pairs its pictures with a description, a category and any link its publisher added.' },
      { title: 'Public profiles', description: 'Profiles introduce a person or business and list the contact details they chose to share.' },
      { title: 'Finding things', description: 'Browse by category from any section, or search titles and descriptions across the whole site.' },
    ],
  },
  contact: {
    eyebrow: 'Contact us',
    title: 'Get in touch',
    description: 'Ask a question, report a problem with a post, or tell us about something you would like to publish.',
  },

  search: {
    metadata: {
      title: 'Search',
      description: 'Search image posts and profiles by title, category or description.',
    },
    hero: {
      title: 'Search the site',
      placeholder: 'Title or topic',
    },
  },
  create: {
    metadata: {
      title: 'Write a draft',
      description: 'Write a draft post in your browser.',
    },
    locked: {
      badge: 'Drafts',
      title: 'Login to write a draft',
      description: 'Drafts are kept in this browser. They are not published to the site.',
    },
    hero: {
      badge: 'Drafts',
      title: 'Write a draft',
      description: 'Drafts are kept in this browser. They are not published to the site. To have something published, contact us.',
    },
    submitLabel: 'Save draft',
    successTitle: 'Draft saved in this browser:',
  },
  auth: {
    login: {
      metadataDescription: 'Login page for this site.',
      badge: 'Account',
      title: 'Login',
      description: 'Your account is stored in this browser, so login on the device where you signed up.',
      formTitle: 'Login',
      submitLabel: 'Login',
      noAccount: 'No account matched these details. Create an account first, then login.',
      success: 'Login successful. Redirecting...',
      createCta: 'Create an account',
    },
    signup: {
      metadataDescription: 'Signup page for this site.',
      badge: 'Account',
      title: 'Create an account',
      description: 'Accounts are stored in this browser only and let you write drafts. Do not reuse a password from another site.',
      formTitle: 'Create account',
      submitLabel: 'Create account',
      passwordShort: 'Use at least 4 characters for the password.',
      success: 'Account created successfully. Redirecting...',
      loginCta: 'Login',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'Related articles',
      fallbackTitle: 'Article details',
    },
    listing: {
      relatedTitle: 'Related listings',
      fallbackTitle: 'Listing details',
    },
    image: {
      relatedTitle: 'Related visuals',
      fallbackTitle: 'Image details',
    },
    profile: {
      relatedTitle: 'Suggested articles',
      fallbackDescription: 'Profile details will appear here once available.',
      visitButton: 'Visit Official Site',
    },
  },
} as const
