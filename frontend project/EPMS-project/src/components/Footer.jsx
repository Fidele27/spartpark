import { ShieldCheck } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-emerald-700 text-emerald-200 text-xs py-4 mt-auto">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck size={14} />
          <span className="font-semibold text-white">EPMS</span>
          <span>— SmartPark, Rubavu District</span>
        </div>
        <p>&copy; {new Date().getFullYear()} Employee Payroll Management System. All rights reserved.</p>
      </div>
    </footer>
  )
}
