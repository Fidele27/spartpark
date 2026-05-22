import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'
import Spinner from './Spinner'

export default function Table({ columns, data, loading, emptyMessage = 'No records found.', searchable = true, totalsRow }) {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (!search.trim()) return data
    const q = search.toLowerCase()
    return data.filter(row =>
      columns.some(col => {
        if (col.key === 'actions' || col.searchable === false) return false
        const val = col.render ? col.render(row) : row[col.key]
        return String(val || '').toLowerCase().includes(q)
      })
    )
  }, [data, search, columns])

  return (
    <div className="card overflow-hidden">
      {searchable && (
        <div className="px-4 pt-4 pb-2">
          <div className="relative max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by name, department, position..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-9 text-sm"
            />
          </div>
        </div>
      )}

      <div className="block md:hidden">
        {loading ? (
          <div className="p-8"><Spinner /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-10 text-slate-400 px-4">{emptyMessage}</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((row, i) => (
              <div key={row._id || i} className="p-4 space-y-2 hover:bg-green-50/40 transition-colors">
                {columns.map(col => {
                  if (col.key === 'actions') {
                    return <div key={col.key} className="flex gap-2 pt-2">{col.render ? col.render(row, i) : row[col.key]}</div>
                  }
                  return (
                    <div key={col.key} className="flex justify-between items-center">
                      <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">{col.label}</span>
                      <span className="text-sm text-slate-700 font-medium">{col.render ? col.render(row, i) : row[col.key]}</span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-green-600">
              {columns.map(col => (
                <th key={col.key} className="th-cell border border-green-700">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={columns.length} className="text-center py-8 border border-slate-200"><Spinner /></td></tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-10 text-slate-400 border border-slate-200">{emptyMessage}</td>
              </tr>
            ) : filtered.map((row, i) => (
              <tr key={row._id || i} className={`transition-colors duration-100 hover:bg-green-50/60 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}`}>
                {columns.map(col => (
                  <td key={col.key} className="td-cell border border-slate-200">
                    {col.render ? col.render(row, i) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {totalsRow && !loading && filtered.length > 0 && (
            <tfoot>
              <tr className="bg-green-100 border-t-2 border-green-600">
                {columns.map(col => (
                  <td key={col.key} className="px-3 sm:px-4 py-3.5 text-sm font-bold text-green-900 border border-slate-200">
                    {col.key === 'actions' ? '' : totalsRow[col.key] ?? ''}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {search && filtered.length < data.length && (
        <div className="px-4 py-2.5 text-xs text-slate-500 border-t border-slate-200 bg-slate-50/50">
          Showing {filtered.length} of {data.length} records
        </div>
      )}
    </div>
  )
}
