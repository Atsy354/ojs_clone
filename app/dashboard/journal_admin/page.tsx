import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { StatCard } from "@/components/dashboard/stat-card"
import { BookOpen, Users, FileText, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

async function getJournalAdminStats() {
  const supabase = await createClient()

  const { data: user } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Verify user is journal admin
  const { data: userData, error: userError } = await supabase.from("users").select("role").eq("id", user.id).single()

  if (userError || userData?.role !== "journal_admin") {
    redirect("/auth/login")
  }

  // Get stats for journal admin
  const [articlesRes, reviewsRes, submissionsRes] = await Promise.all([
    supabase.from("articles").select("count", { count: "exact" }),
    supabase.from("reviews").select("count", { count: "exact" }),
    supabase.from("submissions").select("count", { count: "exact" }).eq("status", "submitted"),
  ])

  return {
    user,
    stats: {
      articles: articlesRes.count || 0,
      reviews: reviewsRes.count || 0,
      pending: submissionsRes.count || 0,
      reviewers: 8, // Placeholder
    },
  }
}

export default async function JournalAdminDashboard() {
  const { user, stats } = await getJournalAdminStats()

  const handleLogout = async () => {
    "use server"
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect("/auth/login")
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar role="journal_admin" onLogout={handleLogout} />

      <main className="flex-1 md:ml-64 overflow-auto">
        <div className="p-6 md:p-8">
          <Header title="Journal Management" description="Manage articles and the review process" />

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
            <StatCard
              label="Total Articles"
              value={stats.articles}
              icon={<BookOpen className="w-8 h-8" />}
              trend={{ value: 15, isPositive: true }}
            />
            <StatCard
              label="Active Reviews"
              value={stats.reviews}
              icon={<FileText className="w-8 h-8" />}
              trend={{ value: 8, isPositive: true }}
            />
            <StatCard
              label="Pending Reviews"
              value={stats.pending}
              icon={<Clock className="w-8 h-8" />}
              trend={{ value: 12, isPositive: false }}
            />
            <StatCard
              label="Reviewers"
              value={stats.reviewers}
              icon={<Users className="w-8 h-8" />}
              trend={{ value: 4, isPositive: true }}
            />
          </div>

          {/* Quick Actions */}
          <div className="mt-12">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                asChild
                className="w-full bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 text-white"
              >
                <Link href="/dashboard/journal_admin/articles">View Articles</Link>
              </Button>
              <Button
                asChild
                className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white"
              >
                <Link href="/dashboard/journal_admin/reviewers">Manage Reviewers</Link>
              </Button>
              <Button
                asChild
                className="w-full bg-purple-600 hover:bg-purple-700 dark:bg-purple-700 dark:hover:bg-purple-800 text-white"
              >
                <Link href="/dashboard/journal_admin/authors">View Authors</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
