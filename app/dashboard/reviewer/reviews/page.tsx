import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { ReviewsTable } from "@/components/dashboard/reviews-table"

async function getReviews() {
  const supabase = await createClient()

  const { data: user } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Verify user is reviewer
  const { data: userData, error: userError } = await supabase.from("users").select("role").eq("id", user.id).single()

  if (userError || userData?.role !== "reviewer") {
    redirect("/auth/login")
  }

  // Get reviewer's assigned reviews with article and author info
  const { data: reviews, error } = await supabase
    .from("reviews")
    .select(`
      id,
      review_status,
      deadline,
      comments,
      articles:article_id(
        title,
        users:author_id(name)
      )
    `)
    .eq("reviewer_id", user.id)
    .order("deadline", { ascending: true })

  if (error) {
    console.error("Error fetching reviews:", error)
    return { reviews: [], user }
  }

  return {
    reviews:
      reviews?.map((r: any) => ({
        id: r.id,
        article_title: r.articles?.title || "Unknown",
        author_name: r.articles?.users?.name || "Unknown",
        review_status: r.review_status,
        deadline: r.deadline,
        comments: r.comments,
      })) || [],
    user,
  }
}

export default async function ReviewsPage() {
  const { reviews, user } = await getReviews()

  const handleSubmitReview = async (id: string, comments: string) => {
    "use server"
    const supabase = await createClient()
    const { error } = await supabase
      .from("reviews")
      .update({
        review_status: "completed",
        comments,
      })
      .eq("id", id)

    if (error) {
      console.error("Error updating review:", error)
    } else {
      redirect("/dashboard/reviewer/reviews")
    }
  }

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
          <Header title="My Reviews" description="Manage your assigned article reviews" />

          <div className="mt-8">
            {reviews.length > 0 ? (
              <ReviewsTable reviews={reviews} onSubmitReview={handleSubmitReview} />
            ) : (
              <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                <p className="text-slate-600 dark:text-slate-400">
                  No reviews assigned yet. Check back later for new review requests.
                </p>
              </div>
            )}
          </div>

          {/* Stats Summary */}
          {reviews.length > 0 && (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                <p className="text-yellow-800 dark:text-yellow-200 text-sm font-semibold">
                  Pending: {reviews.filter((r) => r.review_status === "pending").length}
                </p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <p className="text-green-800 dark:text-green-200 text-sm font-semibold">
                  Completed: {reviews.filter((r) => r.review_status === "completed").length}
                </p>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <p className="text-red-800 dark:text-red-200 text-sm font-semibold">
                  Overdue:{" "}
                  {reviews.filter((r) => r.review_status === "pending" && new Date(r.deadline) < new Date()).length}
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
