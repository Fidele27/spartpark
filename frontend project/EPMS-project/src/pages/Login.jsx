import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LockKeyhole, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import FormInput from '../components/FormInput'
import Button from '../components/Button'
import Alert from '../components/Alert'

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
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4 py-8">
      <div className="bg-white w-full max-w-md rounded-lg shadow-xl border border-slate-200 p-6 sm:p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-700 rounded-lg mb-4 text-white">
            <ShieldCheck size={34} aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-black text-slate-800">EPMS</h1>
          <p className="text-slate-500 text-sm mt-1">Employee Payroll Management System</p>
          <p className="text-slate-400 text-xs mt-0.5">SmartPark — Rubavu District</p>
        </div>

        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}
        {error   && <Alert type="error"   message={error}   onClose={() => setError('')}   />}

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
          <Button
            variant="primary"
            icon={LockKeyhole}
            loading={loading}
            type="submit"
            className="mt-2 w-full py-3"
          >
            Sign In
          </Button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          New user?{' '}
          <Link to="/register" className="font-semibold text-blue-700 hover:text-blue-800">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
