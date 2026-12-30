import type { ReactNode } from 'react'
import { EditableNavbar } from '@/editable/shell/EditableNavbar'
import { EditableFooter } from '@/editable/shell/EditableFooter'
import { EditablePageMotion } from '@/editable/shell/EditablePageMotion'
import { siteFont } from '@/editable/theme/fonts'

const ICON_VERSION = '20261230'

/*
  White sheet on the teal frame. The icon links are hoisted into <head> by React,
  so every page that uses the shell gets the brand favicon.
*/
export function EditableSiteShell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`editable-site-root ${siteFont.variable} min-h-screen bg-[var(--editable-frame-bg)] text-[var(--slot4-page-text)]`}>
      <link rel="icon" href={`/favicon.svg?v=${ICON_VERSION}`} type="image/svg+xml" />
      <link rel="icon" href={`/favicon.png?v=${ICON_VERSION}`} type="image/png" sizes="512x512" />
      <link rel="apple-touch-icon" href={`/apple-icon.png?v=${ICON_VERSION}`} />
      <div className={`mx-auto flex min-h-screen w-full max-w-[1400px] flex-col lg:w-[82.4%] ${className}`}>
        <EditableNavbar />
        <div className="flex flex-1 flex-col bg-[var(--slot4-page-bg)]">
          <EditablePageMotion>{children}</EditablePageMotion>
        </div>
        <EditableFooter />
      </div>
    </div>
  )
}
