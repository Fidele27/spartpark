import { BadgeDollarSign, Building2, FileText, Users } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useEmployees } from '../hooks/useEmployees'
import { useDepartments } from '../hooks/useDepartments'
import { useSalary } from '../hooks/useSalary'
import { formatCurrency } from '../utils/formatCurrency'

function StatCard({ label, value, color, icon: Icon }) {
  const colors = {
    blue: 'bg-blue-700',
    green: 'bg-emerald-600',
    amber: 'bg-amber-500',
    purple: 'bg-purple-600',
  }

  return (
    <div className="card p-4 sm:p-5 lg:p-6 flex items-center gap-3 sm:gap-4">
      <div className={`${colors[color]} w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center shrink-0`}>
        <Icon className="text-white" size={20} sm:size={24} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-lg sm:text-2xl font-black text-slate-800 truncate">{value}</p>
        <p className="text-xs sm:text-sm text-slate-500 truncate">{label}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { employees } = useEmployees()
  const { departments } = useDepartments()
  const { salaries } = useSalary()

  const totalNet = salaries.reduce((s, r) => s + (r.netSalary || 0), 0)

  return (
    <div>
      <h1 className="page-title">Welcome back, {user?.username}</h1>
      <p className="page-subtitle">SmartPark Employee Payroll Management - Rubavu District</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total employees" value={employees.length} color="blue" icon={Users} />
        <StatCard label="Departments" value={departments.length} color="green" icon={Building2} />
        <StatCard label="Salary records" value={salaries.length} color="amber" icon={BadgeDollarSign} />
        <div className="card p-4 sm:p-5 lg:p-6">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Total net paid</p>
          <p className="text-lg sm:text-xl font-black text-emerald-600">{formatCurrency(totalNet)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { title: 'Employees', desc: 'Add, view and manage employee records.', color: 'border-blue-500', icon: Users },
          { title: 'Departments', desc: 'Manage departments and their salary bands.', color: 'border-green-500', icon: Building2 },
          { title: 'Salary', desc: 'Process payroll, create, update and delete.', color: 'border-amber-500', icon: BadgeDollarSign },
          { title: 'Reports', desc: 'Generate monthly payroll reports.', color: 'border-purple-500', icon: FileText },
        ].map(c => (
          <div key={c.title} className={`card p-4 sm:p-5 border-l-4 ${c.color}`}>
            <h3 className="font-bold text-slate-800 mb-1 flex items-center gap-2">
              <c.icon size={16} sm:size={18} aria-hidden="true" />
              <span className="truncate">{c.title}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">{c.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
