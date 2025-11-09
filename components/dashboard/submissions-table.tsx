"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

interface Submission {
  id: string
  title: string
  status: string
  created_at: string
  abstract: string
}

interface SubmissionsTableProps {
  submissions: Submission[]
}

export function SubmissionsTable({ submissions }: SubmissionsTableProps) {
  const statusColors: Record<string, string> = {
    draft: "bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200",
    submitted: "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200",
    rejected: "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200",
  }

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
      <Table>
        <TableHeader className="bg-slate-50 dark:bg-slate-800">
          <TableRow className="border-slate-200 dark:border-slate-700">
            <TableHead className="text-slate-900 dark:text-white">Title</TableHead>
            <TableHead className="text-slate-900 dark:text-white">Status</TableHead>
            <TableHead className="text-slate-900 dark:text-white">Submitted</TableHead>
            <TableHead className="text-slate-900 dark:text-white">Abstract</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {submissions.map((submission) => (
            <TableRow
              key={submission.id}
              className="border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <TableCell className="font-medium text-slate-900 dark:text-white">{submission.title}</TableCell>
              <TableCell>
                <Badge className={statusColors[submission.status] || statusColors.draft}>{submission.status}</Badge>
              </TableCell>
              <TableCell className="text-slate-600 dark:text-slate-400">
                {new Date(submission.created_at).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-slate-600 dark:text-slate-400 max-w-xs truncate">
                {submission.abstract}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
