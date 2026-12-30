'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CircleUserRound, Images, LogOut, Mail, Menu, PenLine, Search, X } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { EditableLogo } from '@/editable/shell/EditableLogo'
import { globalContent } from '@/editable/content/global.content'

const enabledTasks = SITE_CONFIG.tasks.filter((task) => task.enabled)
const firstTask = enabledTasks[0]
const navLinks = globalContent.nav.primaryLinks

function SearchForm({ className = '' }: { className?: string }) {
  return (
    <form action="/search" role="search" className={`flex h-10 ${className}`}>
      <input
        name="q"
        type="search"
        aria-label="Search posts"
        placeholder="Search here..."
        className="min-w-0 flex-1 border border-r-0 border-[#dcdcdc] bg-white px-4 text-sm outline-none placeholder:text-[#767676] focus:border-[var(--slot4-accent)]"
      />
      <button type="submit" aria-label="Search" className="flex w-14 shrink-0 items-center justify-center bg-[var(--slot4-accent-fill)] text-white transition hover:bg-[var(--slot4-dark-bg)]">
        <Search className="h-4 w-4" />
      </button>
    </form>
  )
}

export function EditableNavbar() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { session, logout } = useEditableLocalAuthSession()
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))

  return (
    <>
      <p className="px-4 py-2 text-center text-xs text-white">{SITE_CONFIG.tagline}</p>

      <header className="sticky top-0 z-50 border-b border-[#dcdcdc] bg-white lg:static">
        <div className="flex h-[72px] items-center justify-between gap-6 px-5 sm:px-8 lg:h-[86px] lg:px-[4%]">
          <EditableLogo />
          <div className="hidden items-center gap-2 lg:flex">
            <SearchForm className="w-[250px]" />
            <Link href="/contact" className="inline-flex h-10 items-center gap-2 whitespace-nowrap bg-[var(--slot4-accent-fill)] px-4 text-sm text-white transition hover:bg-[var(--slot4-dark-bg)]">
              Get in Touch <Mail className="h-4 w-4" />
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-11 w-11 shrink-0 items-center justify-center lg:hidden"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open ? (
          <div id="mobile-menu" className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-[#dcdcdc] px-5 pb-6 pt-5 sm:px-8 lg:hidden">
            <SearchForm />
            <nav aria-label="Mobile" className="mt-4 grid">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={`border-b border-[#ececec] py-3.5 text-sm font-medium uppercase ${isActive(item.href) ? 'text-[var(--slot4-accent)]' : ''}`}
                >
                  {item.label}
                </Link>
              ))}
              <Link href={session ? '/create' : '/login'} onClick={() => setOpen(false)} className="border-b border-[#ececec] py-3.5 text-sm font-medium uppercase">
                {session ? 'Write a draft' : 'Login'}
              </Link>
              {session ? (
                <button type="button" onClick={() => { logout(); setOpen(false) }} className="border-b border-[#ececec] py-3.5 text-left text-sm font-medium uppercase">
                  Logout
                </button>
              ) : null}
            </nav>
          </div>
        ) : null}
      </header>

      <div className="sticky top-0 z-50 hidden h-[60px] items-center justify-between bg-white px-[3.5%] shadow-[0_2px_4px_rgba(0,0,0,0.22)] lg:flex">
        <nav aria-label="Main" className="flex items-center">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={`px-2.5 py-2 text-[13px] font-medium uppercase transition hover:text-[var(--slot4-accent)] ${isActive(item.href) ? 'text-[var(--slot4-accent)]' : 'text-[#1c1c1c]'}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 text-[#1c1c1c]">
          {firstTask ? (
            <Link href={firstTask.route} aria-label={`Browse ${firstTask.label.toLowerCase()} posts`} className="flex h-10 w-10 items-center justify-center transition hover:text-[var(--slot4-accent)]">
              <Images className="h-6 w-6" />
            </Link>
          ) : null}
          {session ? (
            <>
              <Link href="/create" aria-label="Write a draft" className="flex h-10 w-10 items-center justify-center transition hover:text-[var(--slot4-accent)]"><PenLine className="h-5 w-5" /></Link>
              <button type="button" onClick={logout} aria-label={`Log out ${session.name}`} className="flex h-10 w-10 items-center justify-center transition hover:text-[var(--slot4-accent)]"><LogOut className="h-5 w-5" /></button>
            </>
          ) : (
            <Link href="/login" aria-label="Login" className="flex h-10 w-10 items-center justify-center transition hover:text-[var(--slot4-accent)]">
              <CircleUserRound className="h-7 w-7" />
            </Link>
          )}
        </div>
      </div>
    </>
  )
}
