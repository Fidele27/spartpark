import Spinner from './Spinner'

export default function Table({ columns, data, loading, emptyMessage = 'No records found.' }) {
  return (
    <div className="card overflow-hidden">
      {/* Mobile Card View */}
      <div className="block md:hidden">
        {loading ? (
          <div className="p-8"><Spinner /></div>
        ) : data.length === 0 ? (
          <div className="text-center py-10 text-slate-400 px-4">
            {emptyMessage}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {data.map((row, i) => (
              <div key={row._id || i} className="p-4 space-y-2">
                {columns.map(col => {
                  if (col.key === 'actions') {
                    return (
                      <div key={col.key} className="flex gap-2 pt-2">
                        {col.render ? col.render(row, i) : row[col.key]}
                      </div>
                    )
                  }
                  return (
                    <div key={col.key} className="flex justify-between items-center">
                      <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                        {col.label}
                      </span>
                      <span className="text-sm text-slate-700 font-medium">
                        {col.render ? col.render(row, i) : row[col.key]}
                      </span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full min-w-max text-sm">
          <thead>
            <tr className="bg-blue-700">
              {columns.map(col => (
                <th key={col.key} className="th-cell">{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={columns.length}><Spinner /></td></tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-10 text-slate-400">
                  {emptyMessage}
                </td>
              </tr>
            ) : data.map((row, i) => (
              <tr key={row._id || i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                {columns.map(col => (
                  <td key={col.key} className="td-cell">
                    {col.render ? col.render(row, i) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}