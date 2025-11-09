import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export default async function Page() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()

  if (data?.user) {
    // Get user role from users table
    const { data: userData } = await supabase.from("users").select("role").eq("id", data.user.id).single()

    const role = userData?.role || "author"
    redirect(`/dashboard/${role}`)
  }

  redirect("/auth/login")
}
