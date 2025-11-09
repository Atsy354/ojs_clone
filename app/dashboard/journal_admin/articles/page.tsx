import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { ArticlesTable } from "@/components/dashboard/articles-table"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus } from "lucide-react"

async function getArticles() {
  const supabase = await createClient()

  const { data: user } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Verify user is journal admin
  const { data: userData, error: userError } = await supabase.from("users").select("role").eq("id", user.id).single()

  if (userError || userData?.role !== "journal_admin") {
    redirect("/auth/login")
  }

  // Get articles with author names
  const { data: articles, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      status,
      submission_date,
      author_id,
      users:author_id(name)
    `)
    .order("submission_date", { ascending: false })

  if (error) {
    console.error("Error fetching articles:", error)
    return { articles: [], user }
  }

  return {
    articles:
      articles?.map((a: any) => ({
        id: a.id,
        title: a.title,
        author: a.users?.name || "Unknown",
        status: a.status,
        submission_date: a.submission_date,
      })) || [],
    user,
  }
}

export default async function ArticlesPage() {
  const { articles, user } = await getArticles()

  const handleLogout = async () => {
    "use server"
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect("/auth/login")
  }

  const handleEdit = (article: any) => {
    console.log("Edit article:", article)
  }

  const handleDelete = async (id: string) => {
    "use server"
    const supabase = await createClient()
    await supabase.from("articles").delete().eq("id", id)
    redirect("/dashboard/journal_admin/articles")
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar role="journal_admin" onLogout={handleLogout} />

      <main className="flex-1 md:ml-64 overflow-auto">
        <div className="p-6 md:p-8">
          <div className="flex items-center justify-between mb-8">
            <Header title="Articles" description="Manage journal articles and submissions" />
            <Button
              asChild
              className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 text-white"
            >
              <Link href="/dashboard/journal_admin/articles/new" className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                New Article
              </Link>
            </Button>
          </div>

          <ArticlesTable articles={articles} onEdit={handleEdit} onDelete={handleDelete} />

          {articles.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-600 dark:text-slate-400">No articles found. Start by creating a new article.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
