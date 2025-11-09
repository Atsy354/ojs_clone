import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { StatCard } from "@/components/dashboard/stat-card"
import { BookOpen, Clock, CheckCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

async function getReviewerStats() {
  const supabase = await createClient()

  const { data: user } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Verify user is reviewer
  const { data: userData, error: userError } = await supabase.from("users").select("role").eq("id", user.id).single()

  if (userError || userData?.role !== "reviewer") {
    redirect("/auth/login")
  }

  // Get reviewer's statistics
  const [totalRes, pendingRes, completedRes, overdueRes] = await Promise.all([
    supabase.from("reviews").select("count", { count: "exact" }).eq("reviewer_id", user.id),
    supabase
      .from("reviews")
      .select("count", { count: "exact" })
      .eq("reviewer_id", user.id)
      .eq("review_status", "pending"),
    supabase
      .from("reviews")
      .select("count", { count: "exact" })
      .eq("reviewer_id", user.id)
      .eq("review_status", "completed"),
    supabase
      .from("reviews")
      .select("count", { count: "exact" })
      .eq("reviewer_id", user.id)
      .eq("review_status", "overdue"),
  ])

  return {
    user,
    stats: {
      total: totalRes.count || 0,
      pending: pendingRes.count || 0,
      completed: completedRes.count || 0,
      overdue: overdueRes.count || 0,
    },
  }
}

export default async function ReviewerDashboard() {
  const { user, stats } = await getReviewerStats()

  const handleLogout = async () => {
    "use server"
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect("/auth/login")
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar role="reviewer" onLogout={handleLogout} />

      <main className="flex-1 md:ml-64 overflow-auto">
        <div className="p-6 md:p-8">
          <Header title="Reviewer Dashboard" description="Manage and track your peer reviews" />

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
            <StatCard label="Total Reviews" value={stats.total} icon={<BookOpen className="w-8 h-8" />} />
            <StatCard
              label="Pending"
              value={stats.pending}
              icon={<Clock className="w-8 h-8" />}
              trend={{ value: stats.pending > 0 ? 50 : 0, isPositive: false }}
            />
            <StatCard
              label="Completed"
              value={stats.completed}
              icon={<CheckCircle className="w-8 h-8" />}
              trend={{ value: 100, isPositive: true }}
            />
            <StatCard
              label="Overdue"
              value={stats.overdue}
              icon={<AlertCircle className="w-8 h-8" />}
              trend={{ value: stats.overdue > 0 ? 25 : 0, isPositive: false }}
            />
          </div>

          {/* Quick Actions */}
          <div className="mt-12">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h2>
            <Button
              asChild
              className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white"
            >
              <Link href="/dashboard/reviewer/reviews">View All Reviews</Link>
            </Button>
          </div>

          {/* Alerts */}
          {stats.overdue > 0 && (
            <div className="mt-8 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-red-800 dark:text-red-200">
                <span className="font-semibold">{stats.overdue} review(s)</span> are overdue. Please submit your reviews
                as soon as possible.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
