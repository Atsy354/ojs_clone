"use client"

interface HeaderProps {
  title: string
  description?: string
}

export function Header({ title, description }: HeaderProps) {
  return (
    <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{title}</h1>
      {description && <p className="text-slate-600 dark:text-slate-400 mt-2">{description}</p>}
    </div>
  )
}
