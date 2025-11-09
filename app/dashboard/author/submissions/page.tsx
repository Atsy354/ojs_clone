import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { SubmissionsTable } from "@/components/dashboard/submissions-table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { SubmissionForm } from "@/components/dashboard/submission-form"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

async function getSubmissions() {
  const supabase = await createClient()

  const { data: user } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Verify user is author
  const { data: userData, error: userError } = await supabase.from("users").select("role").eq("id", user.id).single()

  if (userError || userData?.role !== "author") {
    redirect("/auth/login")
  }

  // Get author's submissions
  const { data: submissions, error } = await supabase
    .from("submissions")
    .select("*")
    .eq("author_id", user.id)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching submissions:", error)
    return { submissions: [], user }
  }

  return {
    submissions: submissions || [],
    user,
  }
}

export default async function SubmissionsPage() {
  const { submissions, user } = await getSubmissions()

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
          <div className="flex items-center justify-between mb-8">
            <Header title="My Submissions" description="Manage your article submissions and track their status" />
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 text-white flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  New Submission
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-svh overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Submit New Article</DialogTitle>
                  <DialogDescription>Fill out the form below to submit your article for review</DialogDescription>
                </DialogHeader>
                <SubmissionForm authorId={user.id} />
              </DialogContent>
            </Dialog>
          </div>

          {submissions.length > 0 ? (
            <SubmissionsTable submissions={submissions} />
          ) : (
            <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                No submissions yet. Start by creating your first submission.
              </p>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 text-white">
                    Create First Submission
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-svh overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Submit New Article</DialogTitle>
                    <DialogDescription>Fill out the form below to submit your article for review</DialogDescription>
                  </DialogHeader>
                  <SubmissionForm authorId={user.id} />
                </DialogContent>
              </Dialog>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
