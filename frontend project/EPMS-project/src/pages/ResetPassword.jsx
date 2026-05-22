import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ShieldCheck, LockKeyhole, ArrowLeft } from 'lucide-react'
import { resetPasswordAPI } from '../api/authAPI'
import FormInput from '../components/FormInput'
import Button from '../components/Button'
import Alert from '../components/Alert'
import Footer from '../components/Footer'

const PASSWORD_RE = /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/

export default function ResetPassword() {
  const { token } = useParams()
  const navigate  = useNavigate()

  const [password, setPassword]     = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError]           = useState('')
  const [success, setSuccess]       = useState('')
  const [loading, setLoading]       = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!password) { setError('Password is required'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    if (!PASSWORD_RE.test(password)) { setError('Password must contain uppercase, lowercase and a number'); return }
    if (password !== confirmPassword) { setError('Passwords do not match'); return }

    setLoading(true)
    try {
      await resetPasswordAPI(token, { password })
      setSuccess('Password reset successful! Redirecting to login...')
      setTimeout(() => navigate('/login', { replace: true }), 2000)
    } catch (err) {
      setError(err.message || 'Password reset failed. The link may be invalid or expired.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-8">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-xl mb-4 text-white">
            <ShieldCheck size={34} aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-black text-slate-800">Reset Password</h1>
          <p className="text-slate-500 text-sm mt-1">Enter your new password</p>
        </div>

        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}
        {error   && <Alert type="error"   message={error}   onClose={() => setError('')}   />}

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <FormInput
            label="New Password"
            type="password"
            placeholder="Min 6 chars, uppercase, lowercase, number"
            value={password}
            onChange={e => setPassword(e.target.value)}
            icon={LockKeyhole}
            autoComplete="new-password"
          />
          <FormInput
            label="Confirm Password"
            type="password"
            placeholder="Re-enter your new password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            icon={LockKeyhole}
            autoComplete="new-password"
          />
          <Button
            variant="primary"
            icon={LockKeyhole}
            loading={loading}
            type="submit"
            className="mt-2 w-full py-3"
          >
            Reset Password
          </Button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          <Link to="/login" className="font-semibold text-green-600 hover:text-green-700 inline-flex items-center gap-1">
            <ArrowLeft size={14} /> Back to Login
          </Link>
        </p>
      </div>
    </div>
      <Footer />
    </div>
  )
}
