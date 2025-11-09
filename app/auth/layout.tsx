import type React from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()

  // If user is already logged in, redirect to their dashboard
  if (data?.user) {
    redirect("/")
  }

  return <>{children}</>
}
