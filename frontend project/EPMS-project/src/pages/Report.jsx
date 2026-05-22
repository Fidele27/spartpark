import { useState, useEffect, useCallback } from 'react'
import { RotateCcw, Printer, FileText, Users, DollarSign, Search } from 'lucide-react'
import { useSalary } from '../hooks/useSalary'
import Button from '../components/Button'
import Table from '../components/Table'
import Spinner from '../components/Spinner'
import { formatCurrency } from '../utils/formatCurrency'

function getCurrentMonth() {
  return new Date().toISOString().slice(0, 7)
}

function generateMonthOptions() {
  const options = []
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const value = d.toISOString().slice(0, 7)
    const label = d.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    options.push({ value, label })
  }
  return options
}

const monthOptions = generateMonthOptions()

export default function Reports() {
  const { getPayroll } = useSalary()
  const [report, setReport]   = useState([])
  const [month, setMonth]     = useState(getCurrentMonth())
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded]   = useState(false)

  const handleFilter = useCallback(async (m) => {
    setLoading(true)
    try {
      const data = await getPayroll(m || undefined)
      setReport(data)
      setLoaded(true)
    } catch (err) {
      setLoaded(true)
    } finally { setLoading(false) }
  }, [getPayroll])

  useEffect(() => {
    handleFilter(month)
  }, [])

  const isAllPeriods = month === 'All'

  const totalGross = report.reduce((s, r) => s + (r.grossSalary || 0), 0)
  const totalDeductions = report.reduce((s, r) => s + (r.totalDeduction || 0), 0)
  const totalNet = report.reduce((s, r) => s + (r.netSalary || 0), 0)

  const handlePrint = () => {
    const printContent = `
      <html>
        <head>
          <title>Payroll Report - ${month || 'All Months'}</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 30px; color: #1e293b; }
            h1 { color: #16a34a; text-align: center; font-size: 24px; margin-bottom: 4px; }
            .subtitle { text-align: center; color: #64748b; margin-bottom: 24px; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 13px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
            th { background-color: #16a34a; color: white; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
            td { color: #334155; }
            tr:nth-child(even) { background-color: #f8fafc; }
            .total-row { font-weight: bold; background-color: #dcfce7 !important; border-top: 2px solid #16a34a; }
            .total-row td { color: #166534; }
            .header-info { text-align: center; margin-bottom: 20px; display: flex; justify-content: space-between; font-size: 13px; color: #64748b; }
            .summary { display: flex; justify-content: space-between; margin: 20px 0; gap: 16px; }
            .summary-box { flex: 1; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; text-align: center; }
            .summary-box h3 { font-size: 11px; text-transform: uppercase; color: #64748b; margin: 0 0 4px 0; letter-spacing: 0.5px; }
            .summary-box p { font-size: 18px; font-weight: 800; color: #16a34a; margin: 0; }
            .footer { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 16px; }
          </style>
        </head>
        <body>
          <h1>EPMS — Monthly Payroll Report</h1>
          <p class="subtitle">Employee Payroll Management System — Rubavu District</p>
          <div class="header-info">
            <span><strong>Period:</strong> ${month === 'All' ? 'All Periods' : month || 'All Periods'}</span>
            <span><strong>Generated:</strong> ${new Date().toLocaleDateString('en-GB')}</span>
            <span><strong>Total Employees:</strong> ${report.length}</span>
          </div>
          <div class="summary">
            <div class="summary-box">
              <h3>Total Gross</h3>
              <p>RWF ${totalGross.toLocaleString()}</p>
            </div>
            <div class="summary-box">
              <h3>Total Deductions</h3>
              <p>RWF ${totalDeductions.toLocaleString()}</p>
            </div>
            <div class="summary-box">
              <h3>Total Net Salary</h3>
              <p>RWF ${totalNet.toLocaleString()}</p>
            </div>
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
                <th>Gross Salary</th>
                <th>Deductions</th>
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
                  <td>${r.employee?.telephone || r.telephone || '—'}</td>
                  <td>${r.employee?.position || r.position || ''}</td>
                  <td>${r.department?.departmentName || '—'}</td>
                  <td style="text-align:right">RWF ${(r.grossSalary || 0).toLocaleString()}</td>
                  <td style="text-align:right">RWF ${(r.totalDeduction || 0).toLocaleString()}</td>
                  <td style="text-align:right; font-weight:bold">RWF ${(r.netSalary || 0).toLocaleString()}</td>
                  <td>${r.month || ''}</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr class="total-row">
                <td colspan="2"><strong>TOTAL</strong></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td style="text-align:right">RWF ${totalGross.toLocaleString()}</td>
                <td style="text-align:right">RWF ${totalDeductions.toLocaleString()}</td>
                <td style="text-align:right">RWF ${totalNet.toLocaleString()}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
          <p class="footer">
            EPMS v2.0 &copy; ${new Date().getFullYear()} — SmartPark, Rubavu District &mdash; This is a system-generated report
          </p>
        </body>
      </html>
    `
    const printWindow = window.open('', '_blank')
    printWindow.document.write(printContent)
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
  }

  const columns = [
    { key: 'no',          label: '#',            render: (_, i) => i + 1 },
    { key: 'firstName',   label: 'First Name',   render: r => r.employee?.firstName || r.firstName },
    { key: 'lastName',    label: 'Last Name',    render: r => r.employee?.lastName  || r.lastName  },
    { key: 'telephone',   label: 'Telephone',    render: r => r.employee?.telephone || r.telephone || '—' },
    { key: 'position',    label: 'Position',     render: r => r.employee?.position  || r.position  },
    { key: 'department',  label: 'Department',   render: r => r.department?.departmentName || '—' },
    { key: 'grossSalary', label: 'Gross Salary', render: r => formatCurrency(r.grossSalary || 0) },
    { key: 'deductions',  label: 'Deductions',   render: r => <span className="font-medium text-green-800">{formatCurrency(r.totalDeduction || 0)}</span> },
    { key: 'netSalary',   label: 'Net Salary',   render: r => <span className="badge-green-light font-bold">{formatCurrency(r.netSalary)}</span> },
    { key: 'month',       label: 'Month' },
  ]

  const totals = report.length ? {
    no: '',
    firstName: 'TOTAL',
    lastName: '',
    telephone: '',
    position: `${report.length} employees`,
    department: '',
    grossSalary: formatCurrency(totalGross),
    deductions: formatCurrency(totalDeductions),
    netSalary: formatCurrency(totalNet),
    month: '',
  } : null

  return (
    <div>
      <h1 className="page-title">Payroll Report</h1>
      <p className="page-subtitle">{isAllPeriods ? 'All payroll periods' : `Payroll data for ${monthOptions.find(m => m.value === month)?.label || month}`}</p>

      <div className="card p-4 mb-6 space-y-4 sm:space-y-0 sm:flex sm:flex-wrap sm:items-end sm:gap-4">
        <div className="flex flex-col gap-1 w-full sm:w-auto">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Period Filter</label>
          <select value={month} onChange={e => setMonth(e.target.value)}
            className="input-field w-full sm:w-52">
            <option value="All">View All Periods</option>
            {monthOptions.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <Button variant="primary" icon={Search} onClick={() => handleFilter(month)} loading={loading} className="w-full sm:w-auto">
            Generate Report
          </Button>
          <Button variant="secondary" icon={RotateCcw} onClick={() => { setMonth(getCurrentMonth()); handleFilter(getCurrentMonth()) }} className="w-full sm:w-auto">
            Reset
          </Button>
          {report.length > 0 && (
            <Button variant="success" icon={Printer} onClick={handlePrint} className="w-full sm:w-auto">
              Print Report
            </Button>
          )}
        </div>
      </div>

      {loading && <Spinner />}

      {!loading && loaded && (
        <>
          {report.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
              <div className="card-hover p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Users size={16} className="text-green-600" />
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Employees</p>
                </div>
                <p className="text-2xl font-black text-slate-800">{report.length}</p>
              </div>
              <div className="card-hover p-4">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign size={16} className="text-green-600" />
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Gross</p>
                </div>
                <p className="text-xl font-black text-green-700">{formatCurrency(totalGross)}</p>
              </div>
              <div className="card-hover p-4">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign size={16} className="text-green-700" />
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Deductions</p>
                </div>
                <p className="text-xl font-black text-green-800">{formatCurrency(totalDeductions)}</p>
              </div>
              <div className="card-hover p-4">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign size={16} className="text-green-600" />
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Net Salary</p>
                </div>
                <p className="text-xl font-black text-green-700">{formatCurrency(totalNet)}</p>
              </div>
            </div>
          )}

          <Table
            columns={columns}
            data={report.map((r, i) => ({ ...r, _id: r._id || i }))}
            loading={false}
            searchable={false}
            totalsRow={totals}
            emptyMessage={month && month !== 'All' ? `No payroll records for ${month}.` : 'No payroll records found.'}
          />
        </>
      )}

      {!loading && !loaded && (
        <div className="card py-16 text-center text-slate-400">
          <FileText size={48} className="mx-auto mb-3 text-slate-300" />
          <p className="font-semibold">Loading payroll data...</p>
        </div>
      )}
    </div>
  )
}
