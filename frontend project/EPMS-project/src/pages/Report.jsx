import { useState, useCallback } from 'react'
import { RotateCcw, Search, Printer } from 'lucide-react'
import { useSalary } from '../hooks/useSalary'
import Button from '../components/Button'
import Table from '../components/Table'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import { formatCurrency } from '../utils/formatCurrency'

export default function Reports() {
  const { getPayroll } = useSalary()
  const [report, setReport]   = useState([])
  const [month, setMonth]     = useState('')
  const [loading, setLoading] = useState(false)
  const [alert, setAlert]     = useState({ type: 'success', msg: '' })
  const [searched, setSearched] = useState(false)

  const handleFilter = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getPayroll(month || undefined)
      setReport(data)
      setSearched(true)
    } catch (err) {
      setAlert({ type: 'error', msg: err.message })
    } finally { setLoading(false) }
  }, [month, getPayroll])

  const handlePrint = () => {
    const printContent = `
      <html>
        <head>
          <title>Payroll Report - ${month || 'All Months'}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #1e40af; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f3f4f6; font-weight: bold; }
            .total { font-weight: bold; background-color: #ecfdf5; }
            .header { text-align: center; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>EPMS - Monthly Payroll Report</h1>
            <p><strong>Period:</strong> ${month || 'All Months'}</p>
            <p><strong>Generated:</strong> ${new Date().toLocaleDateString()}</p>
            <p><strong>Total Employees:</strong> ${report.length}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Telephone</th>
                <th>Position</th>
                <th>Department</th>
                <th>Net Salary</th>
                <th>Month</th>
              </tr>
            </thead>
            <tbody>
              ${report.map((r, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td>${r.employee?.firstName || r.firstName || ''}</td>
                  <td>${r.employee?.lastName || r.lastName || ''}</td>
                  <td>${r.employee?.telephone || '—'}</td>
                  <td>${r.employee?.position || r.position || ''}</td>
                  <td>${r.department?.departmentName || '—'}</td>
                  <td>RWF ${r.netSalary?.toLocaleString() || '0'}</td>
                  <td>${r.month || ''}</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr class="total">
                <td colspan="6"><strong>Total Net Salary</strong></td>
                <td><strong>RWF ${totalNet.toLocaleString()}</strong></td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </body>
      </html>
    `
    const printWindow = window.open('', '_blank')
    printWindow.document.write(printContent)
    printWindow.document.close()
    printWindow.print()
  }

  const totalNet = report.reduce((s, r) => s + (r.netSalary || 0), 0)

  const columns = [
    { key: 'no',         label: '#',           render: (_, i) => i + 1 },
    { key: 'firstName',  label: 'First Name',  render: r => r.employee?.firstName || r.firstName },
    { key: 'lastName',   label: 'Last Name',   render: r => r.employee?.lastName  || r.lastName  },
    { key: 'telephone',  label: 'Telephone',   render: r => r.employee?.telephone || '—' },
    { key: 'position',   label: 'Position',    render: r => r.employee?.position  || r.position  },
    { key: 'department', label: 'Department',  render: r => r.department?.departmentName || '—'   },
    { key: 'netSalary',  label: 'Net Salary',  render: r => <span className="badge-green font-bold">{formatCurrency(r.netSalary)}</span> },
    { key: 'month',      label: 'Month' },
  ]

  return (
    <div>
      <h1 className="page-title">Monthly Payroll Report</h1>
      <p className="page-subtitle">Filter by month or load all records</p>

      {alert.msg && <Alert type={alert.type} message={alert.msg} onClose={() => setAlert({ ...alert, msg: '' })} />}

      <div className="card p-4 mb-6 space-y-4 sm:space-y-0 sm:flex sm:flex-wrap sm:items-end sm:gap-4">
        <div className="flex flex-col gap-1 w-full sm:w-auto">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Filter by month</label>
          <input type="month" value={month} onChange={e => setMonth(e.target.value)}
            className="input-field w-full sm:w-52" />
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <Button variant="primary" icon={Search} onClick={handleFilter} loading={loading} className="w-full sm:w-auto">
            Generate Report
          </Button>
          <Button variant="secondary" icon={RotateCcw} onClick={() => { setMonth(''); setReport([]); setSearched(false) }} className="w-full sm:w-auto">
            Clear
          </Button>
          {report.length > 0 && (
            <Button variant="success" icon={Printer} onClick={handlePrint} className="w-full sm:w-auto">
              Print Report
            </Button>
          )}
        </div>
      </div>

      {loading && <Spinner />}

      {!loading && searched && (
        <>
          {report.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="card p-4">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Employees in report</p>
                <p className="text-2xl font-black text-slate-800">{report.length}</p>
              </div>
              <div className="card p-4">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Period</p>
                <p className="text-lg font-bold text-slate-800">{month || 'All months'}</p>
              </div>
              <div className="card p-4">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Total net salary</p>
                <p className="text-xl font-black text-emerald-600">{formatCurrency(totalNet)}</p>
              </div>
            </div>
          )}

          <Table
            columns={columns}
            data={report.map((r, i) => ({ ...r, _id: r._id || i }))}
            loading={false}
            emptyMessage={month ? `No payroll records for ${month}.` : 'No records found.'}
          />

          {report.length > 0 && (
            <div className="mt-4 card p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
              <span className="font-semibold text-slate-600">Grand Total Net Salary</span>
              <span className="text-xl font-black text-emerald-600">{formatCurrency(totalNet)}</span>
            </div>
          )}
        </>
      )}

      {!loading && !searched && (
        <div className="card py-16 text-center text-slate-400">
          <p className="text-4xl mb-3">📊</p>
          <p className="font-semibold">Click "Generate Report" to load payroll data</p>
          <p className="text-sm mt-1">Optionally pick a month to filter results</p>
        </div>
      )}
    </div>
  )
}
