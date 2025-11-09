"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Eye, Upload } from "lucide-react"

interface Review {
  id: string
  article_title: string
  author_name: string
  review_status: string
  deadline: string
  comments?: string
}

interface ReviewsTableProps {
  reviews: Review[]
  onSubmitReview: (id: string, comments: string) => void
}

export function ReviewsTable({ reviews, onSubmitReview }: ReviewsTableProps) {
  const [selectedReview, setSelectedReview] = useState<Review | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [comments, setComments] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
      case "pending":
        return "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200"
      case "overdue":
        return "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
      default:
        return "bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200"
    }
  }

  const isOverdue = (deadline: string) => {
    return new Date(deadline) < new Date()
  }

  const handleOpenDialog = (review: Review) => {
    setSelectedReview(review)
    setComments(review.comments || "")
    setIsDialogOpen(true)
  }

  const handleSubmitReview = async () => {
    if (selectedReview) {
      setIsSubmitting(true)
      await onSubmitReview(selectedReview.id, comments)
      setIsSubmitting(false)
      setIsDialogOpen(false)
    }
  }

  return (
    <>
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800">
            <TableRow className="border-slate-200 dark:border-slate-700">
              <TableHead className="text-slate-900 dark:text-white">Article Title</TableHead>
              <TableHead className="text-slate-900 dark:text-white">Author</TableHead>
              <TableHead className="text-slate-900 dark:text-white">Status</TableHead>
              <TableHead className="text-slate-900 dark:text-white">Deadline</TableHead>
              <TableHead className="text-slate-900 dark:text-white">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.map((review) => (
              <TableRow
                key={review.id}
                className={`border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                  isOverdue(review.deadline) && review.review_status === "pending" ? "bg-red-50 dark:bg-red-900/10" : ""
                }`}
              >
                <TableCell className="font-medium text-slate-900 dark:text-white">{review.article_title}</TableCell>
                <TableCell className="text-slate-600 dark:text-slate-400">{review.author_name}</TableCell>
                <TableCell>
                  <Badge className={getStatusColor(review.review_status)}>{review.review_status}</Badge>
                </TableCell>
                <TableCell
                  className={`${
                    isOverdue(review.deadline) && review.review_status === "pending"
                      ? "text-red-600 dark:text-red-400 font-semibold"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {new Date(review.deadline).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenDialog(review)}
                      className={`${
                        review.review_status === "completed"
                          ? "text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                          : "text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20"
                      }`}
                    >
                      {review.review_status === "completed" ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Review Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedReview?.article_title}</DialogTitle>
            <DialogDescription>
              By {selectedReview?.author_name} · Due:{" "}
              {selectedReview && new Date(selectedReview.deadline).toLocaleDateString()}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="comments" className="text-sm font-semibold">
                Review Comments
              </Label>
              <Textarea
                id="comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Enter your review comments here..."
                className="min-h-40 border-slate-300 dark:border-slate-600 mt-2"
                disabled={selectedReview?.review_status === "completed" || isSubmitting}
              />
            </div>
            {selectedReview?.review_status !== "completed" && (
              <Button
                onClick={handleSubmitReview}
                disabled={isSubmitting || !comments.trim()}
                className="w-full bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 text-white"
              >
                {isSubmitting ? "Submitting..." : "Submit Review"}
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
