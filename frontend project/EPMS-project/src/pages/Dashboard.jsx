import { useNavigate } from 'react-router-dom'
import { BadgeDollarSign, Building2, FileText, Plus, Users, Search, ArrowRight, CheckCircle2, UserPlus, ArrowDown, LayoutDashboard, Network } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useEmployees } from '../hooks/useEmployees'
import { useDepartments } from '../hooks/useDepartments'
import { useSalary } from '../hooks/useSalary'
import { formatCurrency } from '../utils/formatCurrency'

function QuickActions() {
  const navigate = useNavigate()

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <button onClick={() => navigate('/employees')} className="quick-action-btn bg-green-600 text-white hover:bg-green-700">
        <UserPlus size={20} />
        <span>Add Employee</span>
      </button>
      <button onClick={() => navigate('/salary')} className="quick-action-btn bg-green-500 text-white hover:bg-green-600">
        <BadgeDollarSign size={20} />
        <span>Process Salary</span>
      </button>
      <button onClick={() => navigate('/reports')} className="quick-action-btn bg-green-700 text-white hover:bg-green-800">
        <FileText size={20} />
        <span>Generate Report</span>
      </button>
      <button onClick={() => navigate('/departments')} className="quick-action-btn bg-green-600 text-white hover:bg-green-700">
        <Building2 size={20} />
        <span>Departments</span>
      </button>
    </div>
  )
}

function StatCard({ label, value, icon: Icon, subtitle }) {
  return (
    <div className="card-hover p-4 sm:p-5 lg:p-6 flex items-center gap-3 sm:gap-4 cursor-default">
      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-green-100 text-green-700 flex items-center justify-center shrink-0">
        <Icon size={22} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-lg sm:text-2xl font-black text-slate-800 truncate">{value}</p>
        <p className="text-xs sm:text-sm text-slate-500 truncate">{label}</p>
        {subtitle && <p className="text-xs text-green-600 font-medium mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}

function HowItWorks() {
  const steps = [
    { step: 1, title: 'Add Departments', desc: 'Create departments with gross salary bands to structure your organisation.' },
    { step: 2, title: 'Register Employees', desc: 'Add employee details including name, position, department and contact information.' },
    { step: 3, title: 'Configure Deductions', desc: 'Set up tax, insurance, pension and other deductions for each employee.' },
    { step: 4, title: 'Process & Report', desc: 'Generate salary records and export monthly payroll reports with one click.' },
  ]

  return (
    <div className="card p-5 sm:p-6">
      <h2 className="section-title">
        <CheckCircle2 size={20} className="text-green-600" />
        How It Works
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {steps.map(s => (
          <div key={s.step} className="flex gap-3">
            <span className="step-number">{s.step}</span>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">{s.title}</h3>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function SystemFlow() {
  const navigate = useNavigate()
  const nodes = [
    { icon: Building2, label: 'Departments', desc: 'Create departments & set gross salaries', path: '/departments', color: 'bg-green-100 text-green-700 border-green-200' },
    { icon: Users, label: 'Employees', desc: 'Register employees under departments', path: '/employees', color: 'bg-green-100 text-green-700 border-green-200' },
    { icon: BadgeDollarSign, label: 'Deductions', desc: 'Configure tax, insurance, loan & more', path: '/deductions', color: 'bg-green-100 text-green-700 border-green-200' },
    { icon: BadgeDollarSign, label: 'Salary', desc: 'Base — Deductions = Net Salary', path: '/salary', color: 'bg-green-100 text-green-700 border-green-200' },
  ]

  return (
    <div className="card p-5 sm:p-6">
      <h2 className="section-title">
        <Network size={20} className="text-green-600" />
        System Flow
      </h2>
      <p className="text-xs text-slate-500 mb-5">Departments contain Employees. Employees generate Salary via configured Deductions.</p>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-start">
        {nodes.map((node, i) => (
          <div key={node.label} className="flex flex-col items-center">
            <div
              className={`w-full p-4 rounded-xl border ${node.color} text-center cursor-pointer hover:shadow-md transition-all`}
              onClick={() => navigate(node.path)}
            >
              <div className="flex justify-center mb-2">
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm">
                  <node.icon size={20} className="text-green-700" />
                </div>
              </div>
              <h3 className="font-bold text-sm text-slate-800">{node.label}</h3>
              <p className="text-xs text-slate-500 mt-1">{node.desc}</p>
            </div>
            {i < nodes.length - 1 && (
              <div className="hidden sm:flex items-center justify-center py-2">
                <ArrowDown size={20} className="text-green-400" />
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-5 bg-green-50 border border-green-200 rounded-xl p-4">
        <h3 className="text-sm font-bold text-green-800 mb-1">Payroll Formula</h3>
        <p className="text-xs text-green-700 font-mono">
          <strong>Base Salary</strong> (from Department) + <strong>Allowances</strong> — <strong>Deductions</strong> (Tax + Insurance + Pension + Loan + Other) = <strong>Net Salary</strong>
        </p>
      </div>
    </div>
  )
}

function FeatureCard({ title, desc, icon: Icon, path, count }) {
  const navigate = useNavigate()
  return (
    <div className="card-hover p-4 sm:p-5 cursor-pointer" onClick={() => navigate(path)}>
      <div className="flex items-start justify-between mb-2">
        <div className="w-10 h-10 rounded-lg bg-green-100 text-green-700 flex items-center justify-center">
          <Icon size={20} />
        </div>
        <ArrowRight size={16} className="text-slate-300" />
      </div>
      <h3 className="font-bold text-slate-800 text-sm mb-0.5">{title}</h3>
      <p className="text-xs text-slate-500">{desc}</p>
      {count !== undefined && (
        <p className="text-xs text-green-600 font-semibold mt-1.5">{count} records</p>
      )}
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
      <div className="mb-6">
        <h1 className="page-title">Welcome back, {user?.username}</h1>
        <p className="page-subtitle mb-0">Employee Payroll Management System — Rubavu District</p>
      </div>

      <div className="mb-6">
        <h2 className="section-title">
          <Plus size={18} className="text-green-600" />
          Quick Actions
        </h2>
        <QuickActions />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Employees" value={employees.length} icon={Users} subtitle="Active staff" />
        <StatCard label="Departments" value={departments.length} icon={Building2} subtitle="Organisation units" />
        <StatCard label="Salary Records" value={salaries.length} icon={BadgeDollarSign} subtitle="Total processed" />
        <div className="card-hover p-4 sm:p-5 lg:p-6 flex items-center gap-3 sm:gap-4 cursor-default">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-green-100 text-green-700 flex items-center justify-center shrink-0">
            <Search size={22} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-lg sm:text-2xl font-black text-green-700 truncate">{formatCurrency(totalNet)}</p>
            <p className="text-xs sm:text-sm text-slate-500 truncate">Total Net Paid</p>
            <p className="text-xs text-green-600 font-medium mt-0.5">All time</p>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <HowItWorks />
      </div>

      <div className="mb-6">
        <SystemFlow />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <FeatureCard title="Employees" desc="Add, view and manage employee records" icon={Users} path="/employees" count={employees.length} />
        <FeatureCard title="Departments" desc="Manage departments and salary bands" icon={Building2} path="/departments" count={departments.length} />
        <FeatureCard title="Salary" desc="Process payroll and manage records" icon={BadgeDollarSign} path="/salary" count={salaries.length} />
        <FeatureCard title="Reports" desc="Generate monthly payroll reports" icon={FileText} path="/reports" />
      </div>
    </div>
  )
}
