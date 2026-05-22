import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LockKeyhole, ShieldCheck, UserRound, CheckCircle, ArrowRight } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import FormInput from '../components/FormInput'
import Button from '../components/Button'
import Alert from '../components/Alert'
import Footer from '../components/Footer'

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  const [form, setForm]       = useState({ username: '', password: '' })
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.username.trim()) { setError('Username is required'); return }
    if (!form.password)        { setError('Password is required'); return }

    setLoading(true)
    try {
      await login(form)
      setSuccess('Login successful! Redirecting...')
      setTimeout(() => navigate('/dashboard', { replace: true }), 800)
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-600 rounded-2xl mb-5 text-white shadow-lg">
              <ShieldCheck size={44} />
            </div>
            <h1 className="text-3xl font-black text-green-900">EPMS</h1>
            <p className="text-green-700 font-semibold text-base mt-1">Employee Payroll Management System</p>
            <p className="text-green-600/70 text-sm mt-0.5">SmartPark — Rubavu District</p>
          </div>

          <div className="bg-white/90 backdrop-blur-sm border-2 border-green-400 rounded-2xl p-6 sm:p-8 shadow-xl mb-4">
            {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}
            {error   && <Alert type="error"   message={error}   onClose={() => setError('')}   />}

            <div className="bg-green-600 rounded-xl p-5 mb-6 text-white">
              <p className="text-sm font-semibold mb-3 leading-relaxed">A centralized solution for automated payroll, department organization, and error-free salary management.</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
                <span className="flex items-center gap-1"><CheckCircle size={13} /> Assign Departments</span>
                <ArrowRight size={12} className="text-green-300" />
                <span className="flex items-center gap-1"><CheckCircle size={13} /> Register Employees</span>
                <ArrowRight size={12} className="text-green-300" />
                <span className="flex items-center gap-1"><CheckCircle size={13} /> Process Monthly Salary</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <FormInput
                label="Username"
                type="text"
                placeholder="Enter your username"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                icon={UserRound}
                autoComplete="username"
              />
              <FormInput
                label="Password"
                type="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                icon={LockKeyhole}
                autoComplete="current-password"
              />
              <Button variant="primary" icon={LockKeyhole} loading={loading} type="submit" className="mt-2 w-full py-3">
                Sign In
              </Button>
            </form>

            <div className="flex items-center justify-between mt-6 text-sm">
              <Link to="/forgot-password" className="font-semibold text-green-600 hover:text-green-700">
                Forgot Password?
              </Link>
              <Link to="/register" className="font-semibold text-green-600 hover:text-green-700">
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
