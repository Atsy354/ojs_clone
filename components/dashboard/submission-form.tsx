"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"

interface SubmissionFormProps {
  authorId: string
  onSuccess?: () => void
}

export function SubmissionForm({ authorId, onSuccess }: SubmissionFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const [formData, setFormData] = useState({
    title: "",
    abstract: "",
    keywords: "",
    file_url: "",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.from("submissions").insert({
        author_id: authorId,
        title: formData.title,
        abstract: formData.abstract,
        keywords: formData.keywords,
        file_url: formData.file_url || null,
        status: "submitted",
      })

      if (error) throw error

      setSuccess(true)
      setFormData({ title: "", abstract: "", keywords: "", file_url: "" })

      setTimeout(() => {
        setSuccess(false)
        onSuccess?.()
        router.refresh()
      }, 2000)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <Card className="border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-900/20">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-green-100 dark:bg-green-900 p-2">
              <svg
                className="w-6 h-6 text-green-600 dark:text-green-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-green-800 dark:text-green-200">Submission successful!</p>
              <p className="text-sm text-green-700 dark:text-green-300">
                Your submission has been received and is now under review.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-slate-200 dark:border-slate-700">
      <CardHeader>
        <CardTitle>New Submission</CardTitle>
        <CardDescription>Submit your article for peer review</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-2">
            <Label htmlFor="title">Article Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="Enter your article title"
              required
              value={formData.title}
              onChange={handleChange}
              disabled={isLoading}
              className="border-slate-300 dark:border-slate-600"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="abstract">Abstract</Label>
            <Textarea
              id="abstract"
              name="abstract"
              placeholder="Enter your article abstract"
              required
              value={formData.abstract}
              onChange={handleChange}
              disabled={isLoading}
              className="border-slate-300 dark:border-slate-600 min-h-32"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="keywords">Keywords</Label>
            <Input
              id="keywords"
              name="keywords"
              placeholder="Enter keywords separated by commas"
              value={formData.keywords}
              onChange={handleChange}
              disabled={isLoading}
              className="border-slate-300 dark:border-slate-600"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="file_url">Manuscript File URL</Label>
            <Input
              id="file_url"
              name="file_url"
              type="url"
              placeholder="https://example.com/manuscript.pdf"
              value={formData.file_url}
              onChange={handleChange}
              disabled={isLoading}
              className="border-slate-300 dark:border-slate-600"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">Provide a URL to your manuscript file</p>
          </div>

          {error && (
            <div className="rounded-md bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 text-white"
          >
            {isLoading ? "Submitting..." : "Submit Article"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
