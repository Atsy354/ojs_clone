import type React from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export default async function JournalAdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()

  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Verify user is journal admin
  const { data: userData } = await supabase.from("users").select("role").eq("id", data.user.id).single()

  if (userData?.role !== "journal_admin") {
    redirect("/dashboard")
  }

  return <>{children}</>
}
