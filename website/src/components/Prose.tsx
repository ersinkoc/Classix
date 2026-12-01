import type { ReactNode } from 'react'
import { Info } from 'lucide-react'

export function DocPage({ title, lead, children }: { title: string; lead: ReactNode; children: ReactNode }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">{title}</h1>
      <p className="text-lg text-slate-600 dark:text-slate-300 mb-8">{lead}</p>
      {children}
    </div>
  )
}

export function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mb-12 scroll-mt-20">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">{title}</h2>
      {children}
    </section>
  )
}

export function H3({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 id={id} className="text-xl font-semibold text-slate-900 dark:text-white mb-3 mt-8 scroll-mt-20">
      {children}
    </h3>
  )
}

export function Signature({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 id={id} className="text-lg font-mono font-semibold text-sky-600 dark:text-sky-400 mb-2 mt-8 scroll-mt-20 break-words">
      {children}
    </h3>
  )
}

export function P({ children }: { children: ReactNode }) {
  return <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">{children}</p>
}

export function C({ children }: { children: ReactNode }) {
  return <code className="prose-code">{children}</code>
}

export function List({ children }: { children: ReactNode }) {
  return <ul className="list-disc pl-6 space-y-2 text-slate-600 dark:text-slate-300 mb-4">{children}</ul>
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 p-4 my-4 rounded-lg border border-sky-500/30 bg-sky-500/5 text-sm text-slate-600 dark:text-slate-300">
      <Info className="w-5 h-5 flex-shrink-0 text-sky-500" />
      <div>{children}</div>
    </div>
  )
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto my-4 rounded-lg border border-slate-200 dark:border-slate-700">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800">
          <tr>
            {head.map((h) => (
              <th key={h} className="text-left py-3 px-4 text-slate-700 dark:text-slate-300 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-slate-200 dark:border-slate-700">
              {row.map((cell, j) => (
                <td
                  key={j}
                  className={`py-3 px-4 align-top ${
                    j === 0 ? 'font-mono text-sky-600 dark:text-sky-400 whitespace-nowrap' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
