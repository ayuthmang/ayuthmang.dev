import * as Dialog from '@radix-ui/react-dialog'
import React from 'react'
import UnstyledButton from '@/components/unstyled-button'
import styles from './mobile-menu.module.css'
import clsx from 'clsx'
import { PROFILE_LINKS, ROUTES } from '@/constants'
import { Cross1Icon } from '@radix-ui/react-icons'
import { ModeToggle } from '../mode-toggle'
import NextLink from 'next/link'
import { usePathname } from 'next/navigation'
import { GitHubIcon, MediumIcon, DevIcon } from '../header/header'
import { useCloseAbove } from '@/hooks/use-close-above'

/** Tailwind's `md` breakpoint, where the desktop navigation takes over. */
const DESKTOP_QUERY = '(min-width: 48rem)'

export type MobileMenuProps = {
  isOpen?: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}

export function MobileMenu({
  isOpen = false,
  onOpenChange,
  children,
}: MobileMenuProps) {
  // The menu button is hidden from `md` up, so the drawer must not stay open
  // over the desktop layout when the window grows past that width.
  useCloseAbove(DESKTOP_QUERY, isOpen, onOpenChange)

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-(--color-backdrop) opacity-25 backdrop-blur-sm" />
        <div className="fixed inset-0 z-50 flex justify-end bg-(--color-backdrop)">
          <Content>
            <Dialog.Title className="sr-only">Mobile Menu</Dialog.Title>
            <Backdrop />
            <InnerWrapper>
              <Dialog.Close asChild>
                <CloseButton aria-label="Close menu">
                  <Cross1Icon aria-hidden width={24} height={24} />
                </CloseButton>
              </Dialog.Close>
              <Filler />
              <div className="pb-8">
                <Nav>
                  <NavLink href="/" onClick={() => onOpenChange(false)}>Home</NavLink>
                  <NavLink href={ROUTES.BLOG} onClick={() => onOpenChange(false)}>Blog</NavLink>
                  <NavLink href={ROUTES.ABOUT} onClick={() => onOpenChange(false)}>About</NavLink>
                </Nav>
              </div>
              <Filler />
              <div className="flex items-center justify-between border-t border-border pt-6">
                <div className="flex items-center gap-4">
                  <a
                    href={PROFILE_LINKS.GITHUB}
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted-foreground transition-all duration-300 hover:text-foreground hover:-rotate-6 hover:scale-110"
                    aria-label="GitHub"
                  >
                    <GitHubIcon className="h-6 w-6 fill-current" />
                  </a>
                  <a
                    href={PROFILE_LINKS.MEDIUM}
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted-foreground transition-all duration-300 hover:text-foreground hover:-rotate-6 hover:scale-110"
                    aria-label="Medium"
                  >
                    <MediumIcon className="h-6 w-6 fill-current" />
                  </a>
                  <a
                    href={PROFILE_LINKS.DEV}
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted-foreground transition-all duration-300 hover:text-foreground hover:-rotate-6 hover:scale-110"
                    aria-label="Dev.to"
                  >
                    <DevIcon className="h-6 w-6 fill-current" />
                  </a>
                </div>
                <ModeToggle />
              </div>
            </InnerWrapper>
          </Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Backdrop({ children }: React.ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={clsx(
        'absolute top-0 right-0 bottom-0 left-0 bg-(--color-background)',
      )}
      style={{
        animation: `${styles.fadeIn} 500ms`,
      }}
    >
      {children}
    </div>
  )
}

function Content({ children }: React.ComponentPropsWithoutRef<'div'>) {
  return (
    <Dialog.Content
      className={clsx(
        'relative z-50 flex h-full w-[calc(300px+var(--overfill))] flex-col bg-background p-6',
      )}
      style={
        {
          '--overfill': '16px',
          animation: `${styles.slideIn} 500ms both cubic-bezier(0, 0.6, 0.32, 1.06)`,
          animationDelay: '200ms',
        } as React.CSSProperties
      }
    >
      {children}
    </Dialog.Content>
  )
}

function InnerWrapper({ children }: React.ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className="flex h-full flex-col"
      style={{
        animation: `${styles.fadeIn} 600ms both`,
        animationDelay: '400ms',
      }}
    >
      {children}
    </div>
  )
}

function Nav({ children }: React.ComponentPropsWithoutRef<'nav'>) {
  return <nav className="flex flex-col gap-4">{children}</nav>
}

function NavLink({
  children,
  href,
  onClick,
  ...delegated
}: Omit<React.ComponentPropsWithoutRef<typeof NextLink>, 'href'> & { href: string; onClick?: () => void }) {
  const pathname = usePathname()
  const isActive = pathname === href

  return (
    <NextLink
      href={href}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={clsx(
        "text-lg font-medium transition-colors duration-200",
        isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
      {...delegated}
    >
      {children}
    </NextLink>
  )
}

function Filler() {
  return <div className="flex-1" />
}

function CloseButton({
  children,
  ...delegated
}: React.ComponentPropsWithoutRef<typeof UnstyledButton>) {
  return (
    <UnstyledButton
      className="absolute top-2.5 right-[var(--overfill)] p-4"
      {...delegated}
    >
      {children}
    </UnstyledButton>
  )
}

export default MobileMenu
