"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Eye, Trash2, Edit2 } from "lucide-react"

interface Article {
  id: string
  title: string
  author: string
  status: string
  submission_date: string
}

interface ArticlesTableProps {
  articles: Article[]
  onEdit: (article: Article) => void
  onDelete: (id: string) => void
}

export function ArticlesTable({ articles, onEdit, onDelete }: ArticlesTableProps) {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const statusColors: Record<string, string> = {
    submitted: "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200",
    under_review: "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200",
    accepted: "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200",
    rejected: "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200",
    published: "bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200",
  }

  const handleViewArticle = (article: Article) => {
    setSelectedArticle(article)
    setIsDialogOpen(true)
  }

  return (
    <>
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800">
            <TableRow className="border-slate-200 dark:border-slate-700">
              <TableHead className="text-slate-900 dark:text-white">Title</TableHead>
              <TableHead className="text-slate-900 dark:text-white">Author</TableHead>
              <TableHead className="text-slate-900 dark:text-white">Status</TableHead>
              <TableHead className="text-slate-900 dark:text-white">Date</TableHead>
              <TableHead className="text-slate-900 dark:text-white">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {articles.map((article) => (
              <TableRow
                key={article.id}
                className="border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <TableCell className="font-medium text-slate-900 dark:text-white">{article.title}</TableCell>
                <TableCell className="text-slate-600 dark:text-slate-400">{article.author}</TableCell>
                <TableCell>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      statusColors[article.status] || statusColors.submitted
                    }`}
                  >
                    {article.status.replace("_", " ")}
                  </span>
                </TableCell>
                <TableCell className="text-slate-600 dark:text-slate-400">
                  {new Date(article.submission_date).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleViewArticle(article)}
                      className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(article)}
                      className="text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(article.id)}
                      className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* View Article Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedArticle?.title}</DialogTitle>
            <DialogDescription>
              By {selectedArticle?.author} on{" "}
              {selectedArticle && new Date(selectedArticle.submission_date).toLocaleDateString()}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-semibold">Status</Label>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {selectedArticle?.status.replace("_", " ")}
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
