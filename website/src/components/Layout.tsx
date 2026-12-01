import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { Footer } from './Footer'

export function Layout() {
  const location = useLocation()
  const isHome = location.pathname === '/'
  const showSidebar = location.pathname.startsWith('/docs')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50">
      <Header />
      <div className="flex-1 flex">
        {showSidebar && <Sidebar />}
        <main className={`flex-1 min-w-0 ${showSidebar ? 'lg:ml-64' : ''}`}>
          <Outlet />
        </main>
      </div>
      {isHome && <Footer />}
    </div>
  )
}
