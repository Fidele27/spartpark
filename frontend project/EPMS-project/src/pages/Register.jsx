import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LockKeyhole, ShieldCheck, UserPlus, UserRound, Mail } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import FormInput from '../components/FormInput'
import Button from '../components/Button'
import Alert from '../components/Alert'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm]       = useState({ username: '', email: '', password: '' })
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      await register({ username: form.username, email: form.email, password: form.password })
      setSuccess('Account created successfully! Redirecting...')
      setTimeout(() => navigate('/dashboard', { replace: true }), 800)
    } catch (err) {
      setError(err.message || 'Registration failed')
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
          <h1 className="text-2xl font-black text-slate-800">Create Account</h1>
          <p className="text-slate-500 text-sm mt-1">Register for your private EPMS workspace</p>
        </div>

        <Alert type="error" message={error} onClose={() => setError('')} />
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormInput
            label="Username"
            type="text"
            placeholder="Choose a username"
            value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })}
            required
            icon={UserRound}
          />
          <FormInput
            label="Email"
            type="email"
            placeholder="Enter your email address"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            required
            icon={Mail}
          />
          <FormInput
            label="Password"
            type="password"
            placeholder="Enter your password ..."
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            required
            minLength={6}
            icon={LockKeyhole}
          />
          <Button variant="primary" icon={UserPlus} loading={loading} type="submit" className="mt-2 w-full py-3">
            Register
          </Button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blue-700 hover:text-blue-800">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
