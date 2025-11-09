import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { StatCard } from "@/components/dashboard/stat-card"
import { BookOpen, Users, FileText, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

async function getSuperAdminStats() {
  const supabase = await createClient()

  const { data: user } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Get user role to verify authorization
  const { data: userData, error: userError } = await supabase.from("users").select("role").eq("id", user.id).single()

  if (userError || userData?.role !== "super_admin") {
    redirect("/auth/login")
  }

  // Get stats
  const [journalsRes, usersRes, articlesRes, submissionsRes] = await Promise.all([
    supabase.from("journals").select("count", { count: "exact" }),
    supabase.from("users").select("count", { count: "exact" }),
    supabase.from("articles").select("count", { count: "exact" }),
    supabase.from("submissions").select("count", { count: "exact" }),
  ])

  return {
    user,
    stats: {
      journals: journalsRes.count || 0,
      users: usersRes.count || 0,
      articles: articlesRes.count || 0,
      submissions: submissionsRes.count || 0,
    },
  }
}

export default async function SuperAdminDashboard() {
  const { user, stats } = await getSuperAdminStats()

  const handleLogout = async () => {
    "use server"
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect("/auth/login")
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar role="super_admin" onLogout={handleLogout} />

      <main className="flex-1 md:ml-64 overflow-auto">
        <div className="p-6 md:p-8">
          <Header title="Dashboard" description="Welcome to the OJS Management System" />

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
            <StatCard
              label="Total Journals"
              value={stats.journals}
              icon={<BookOpen className="w-8 h-8" />}
              trend={{ value: 12, isPositive: true }}
            />
            <StatCard
              label="Total Users"
              value={stats.users}
              icon={<Users className="w-8 h-8" />}
              trend={{ value: 8, isPositive: true }}
            />
            <StatCard
              label="Total Articles"
              value={stats.articles}
              icon={<FileText className="w-8 h-8" />}
              trend={{ value: 5, isPositive: true }}
            />
            <StatCard
              label="Pending Submissions"
              value={stats.submissions}
              icon={<Clock className="w-8 h-8" />}
              trend={{ value: 3, isPositive: false }}
            />
          </div>

          {/* Quick Actions */}
          <div className="mt-12">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                asChild
                className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900"
              >
                <Link href="/dashboard/super_admin/journals">Manage Journals</Link>
              </Button>
              <Button
                asChild
                className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900"
              >
                <Link href="/dashboard/super_admin/users">Manage Users</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
