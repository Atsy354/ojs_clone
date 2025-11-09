"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { BarChart3, BookOpen, Users, Settings, LogOut, Menu } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

interface SidebarProps {
  role: string
  onLogout: () => void
}

export function Sidebar({ role, onLogout }: SidebarProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(true)

  const navItems = {
    super_admin: [
      { icon: BarChart3, label: "Dashboard", href: "/dashboard/super_admin" },
      { icon: BookOpen, label: "Journals", href: "/dashboard/super_admin/journals" },
      { icon: Users, label: "Users", href: "/dashboard/super_admin/users" },
      { icon: Settings, label: "Settings", href: "/dashboard/super_admin/settings" },
    ],
    journal_admin: [
      { icon: BarChart3, label: "Dashboard", href: "/dashboard/journal_admin" },
      { icon: BookOpen, label: "Articles", href: "/dashboard/journal_admin/articles" },
      { icon: Users, label: "Reviewers", href: "/dashboard/journal_admin/reviewers" },
      { icon: Users, label: "Authors", href: "/dashboard/journal_admin/authors" },
    ],
    author: [
      { icon: BarChart3, label: "Dashboard", href: "/dashboard/author" },
      { icon: BookOpen, label: "Submissions", href: "/dashboard/author/submissions" },
    ],
    reviewer: [
      { icon: BarChart3, label: "Dashboard", href: "/dashboard/reviewer" },
      { icon: BookOpen, label: "Reviews", href: "/dashboard/reviewer/reviews" },
    ],
  }

  const items = navItems[role as keyof typeof navItems] || []

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg"
      >
        <Menu className="w-5 h-5" />
      </button>

      <aside
        className={cn(
          "fixed left-0 top-0 h-screen w-64 bg-slate-900 text-white dark:bg-slate-950 dark:border-r dark:border-slate-800 transition-transform duration-200 md:translate-x-0 z-40",
          !isOpen && "-translate-x-full md:translate-x-0",
        )}
      >
        <div className="p-6 border-b border-slate-800">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <span className="bg-white dark:bg-slate-200 text-slate-900 px-2 py-1 rounded">OJS</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {items.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-2 rounded-lg transition-colors",
                  isActive
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-800",
                )}
                onClick={() => setIsOpen(false)}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <Button
            onClick={onLogout}
            className="w-full flex items-center gap-2 justify-center bg-red-600 hover:bg-red-700 text-white"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </aside>
    </>
  )
}
