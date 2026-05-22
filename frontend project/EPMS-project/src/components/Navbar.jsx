import { NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  BadgeDollarSign,
  Building2,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MinusCircle,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/departments', label: 'Departments', icon: Building2 },
  { to: '/employees', label: 'Employees', icon: Users },
  { to: '/deductions', label: 'Deductions', icon: MinusCircle },
  { to: '/salary', label: 'Salary', icon: BadgeDollarSign },
  { to: '/reports', label: 'Reports', icon: FileText },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    setOpen(false)
    navigate('/login')
  }

  const navClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-white text-green-700 shadow-sm' : 'text-green-100 hover:bg-green-600 hover:text-white'
    }`

  return (
    <nav className="bg-green-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between min-h-14">
        <div className="flex items-center gap-2">
          <ShieldCheck size={24} aria-hidden="true" />
          <span className="font-black text-lg tracking-tight">EPMS</span>
          <span className="text-green-200 text-xs font-medium hidden sm:block">Payroll Manager</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-green-100 hover:bg-green-600"
          aria-label="Toggle navigation"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <div className="hidden md:flex items-center gap-1">
          {links.map(link => (
            <NavLink key={link.to} to={link.to} className={navClass}>
              <link.icon size={16} aria-hidden="true" />
              {link.label}
            </NavLink>
          ))}
          <div className="ml-4 flex items-center gap-3 border-l border-green-500 pl-4">
            <span className="text-green-200 text-xs hidden lg:block">{user?.username}</span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 bg-green-800 hover:bg-green-900 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors shadow-sm"
            >
              <LogOut size={15} aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-green-500/50 px-4 py-3 space-y-2">
          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className={navClass}
            >
              <link.icon size={17} aria-hidden="true" />
              {link.label}
            </NavLink>
          ))}
          <div className="flex items-center justify-between pt-2 border-t border-green-500/50 mt-2">
            <span className="text-green-200 text-sm">{user?.username}</span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 bg-green-800 hover:bg-green-900 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors shadow-sm"
            >
              <LogOut size={15} aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
