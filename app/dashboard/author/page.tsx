import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { StatCard } from "@/components/dashboard/stat-card"
import { BookOpen, Clock, CheckCircle, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

async function getAuthorStats() {
  const supabase = await createClient()

  const { data: user } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Verify user is author
  const { data: userData, error: userError } = await supabase.from("users").select("role").eq("id", user.id).single()

  if (userError || userData?.role !== "author") {
    redirect("/auth/login")
  }

  // Get author's statistics
  const [totalRes, submittedRes, acceptedRes, rejectedRes] = await Promise.all([
    supabase.from("submissions").select("count", { count: "exact" }).eq("author_id", user.id),
    supabase.from("submissions").select("count", { count: "exact" }).eq("author_id", user.id).eq("status", "submitted"),
    supabase
      .from("submissions")
      .select("count", { count: "exact" })
      .eq("author_id", user.id)
      .eq("status", "submitted"), // Note: adjust based on articles table
    supabase.from("submissions").select("count", { count: "exact" }).eq("author_id", user.id).eq("status", "rejected"),
  ])

  return {
    user,
    stats: {
      total: totalRes.count || 0,
      submitted: submittedRes.count || 0,
      accepted: acceptedRes.count || 0,
      rejected: rejectedRes.count || 0,
    },
  }
}

export default async function AuthorDashboard() {
  const { user, stats } = await getAuthorStats()

  const handleLogout = async () => {
    "use server"
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect("/auth/login")
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar role="author" onLogout={handleLogout} />

      <main className="flex-1 md:ml-64 overflow-auto">
        <div className="p-6 md:p-8">
          <Header title="Welcome back!" description="Here's an overview of your submissions" />

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
            <StatCard label="Total Submissions" value={stats.total} icon={<BookOpen className="w-8 h-8" />} />
            <StatCard label="Under Review" value={stats.submitted} icon={<Clock className="w-8 h-8" />} />
            <StatCard label="Accepted" value={stats.accepted} icon={<CheckCircle className="w-8 h-8" />} />
            <StatCard label="Rejected" value={stats.rejected} icon={<XCircle className="w-8 h-8" />} />
          </div>

          {/* Quick Actions */}
          <div className="mt-12">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                asChild
                className="w-full bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 text-white"
              >
                <Link href="/dashboard/author/submissions">View My Submissions</Link>
              </Button>
              <Button
                asChild
                className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white"
              >
                <Link href="/dashboard/author/submissions">Submit New Article</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
