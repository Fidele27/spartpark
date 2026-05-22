import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LockKeyhole, ShieldCheck, UserPlus, UserRound, Mail, CheckCircle, ArrowRight } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import FormInput from '../components/FormInput'
import Button from '../components/Button'
import Alert from '../components/Alert'
import Footer from '../components/Footer'

const USERNAME_RE = /^[a-zA-Z0-9_]+$/
const EMAIL_RE    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD_RE = /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/

const emptyForm   = { username: '', email: '', password: '' }
const emptyErrors = { username: '', email: '', password: '' }

function validate(form) {
  const e = { ...emptyErrors }
  if (!form.username.trim()) { e.username = 'Username is required'
  } else if (form.username.trim().length < 3) { e.username = 'At least 3 characters'
  } else if (form.username.trim().length > 30) { e.username = 'Maximum 30 characters'
  } else if (!USERNAME_RE.test(form.username.trim())) { e.username = 'Letters, numbers and underscores only' }

  if (!form.email.trim()) { e.email = 'Email is required'
  } else if (!EMAIL_RE.test(form.email.trim())) { e.email = 'Enter a valid email address' }

  if (!form.password) { e.password = 'Password is required'
  } else if (form.password.length < 6) { e.password = 'At least 6 characters'
  } else if (!PASSWORD_RE.test(form.password)) { e.password = 'Must include uppercase, lowercase and a number' }
  return e
}

export default function Register() {
  const { register } = useAuth()
  const navigate     = useNavigate()

  const [form, setForm]       = useState(emptyForm)
  const [errors, setErrors]   = useState(emptyErrors)
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    const errs = validate(form)
    if (Object.values(errs).some(Boolean)) { setErrors(errs); return }
    setLoading(true)
    try {
      await register({ username: form.username.trim(), email: form.email.trim(), password: form.password })
      setSuccess('Account created successfully! Redirecting...')
      setTimeout(() => navigate('/dashboard', { replace: true }), 800)
    } catch (err) {
      setError(err.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg">
          <div className="card p-6 sm:p-8">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-xl mb-4 text-white">
                <ShieldCheck size={34} />
              </div>
              <h1 className="text-2xl font-black text-slate-800">Create Account</h1>
              <p className="text-green-600 font-semibold text-sm mt-1">Join EPMS — Employee Payroll Management System</p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
              <p className="text-sm font-semibold text-green-800 mb-2">A centralized solution for automated payroll, department organization, and error-free salary management.</p>
              <div className="flex items-center gap-2 text-xs text-green-700 flex-wrap">
                <CheckCircle size={14} /><span>Assign Departments</span>
                <ArrowRight size={12} />
                <CheckCircle size={14} /><span>Register Employees</span>
                <ArrowRight size={12} />
                <CheckCircle size={14} /><span>Process Monthly Salary</span>
              </div>
            </div>

            {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}
            {error   && <Alert type="error"   message={error}   onClose={() => setError('')}   />}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <FormInput label="Username *" type="text" placeholder="Letters, numbers, underscores (min 3)"
                value={form.username} error={errors.username} onChange={e => set('username', e.target.value)}
                icon={UserRound} autoComplete="username" />
              <FormInput label="Email *" type="email" placeholder="user@example.com"
                value={form.email} error={errors.email} onChange={e => set('email', e.target.value)}
                icon={Mail} autoComplete="email" />
              <FormInput label="Password *" type="password" placeholder="Min 6 chars, uppercase, lowercase, number"
                value={form.password} error={errors.password} onChange={e => set('password', e.target.value)}
                icon={LockKeyhole} autoComplete="new-password" />
              <Button variant="primary" icon={UserPlus} loading={loading} type="submit" className="mt-2 w-full py-3">
                Register
              </Button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-green-600 hover:text-green-700">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
