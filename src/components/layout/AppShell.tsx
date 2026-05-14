import type { PropsWithChildren } from 'react'

interface AppShellProps extends PropsWithChildren {
  centered?: boolean
}

export function AppShell({ centered = false, children }: AppShellProps) {
  return (
    <div className={`portal-shell ${centered ? 'portal-shell-centered' : ''}`}>
      <div className="portal-backdrop portal-backdrop-a" />
      <div className="portal-backdrop portal-backdrop-b" />
      <main className="portal-content">{children}</main>
    </div>
  )
}
