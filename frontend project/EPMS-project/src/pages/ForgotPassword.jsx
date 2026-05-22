import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldCheck, Mail, LockKeyhole, ArrowLeft, KeyRound, Copy, Check } from 'lucide-react'
import { forgotPasswordAPI, verifyResetCodeAPI } from '../api/authAPI'
import FormInput from '../components/FormInput'
import Button from '../components/Button'
import Alert from '../components/Alert'
import Footer from '../components/Footer'

export default function ForgotPassword() {
  const navigate = useNavigate()

  const [step, setStep]           = useState('email')
  const [email, setEmail]         = useState('')
  const [devCode, setDevCode]     = useState('')
  const [code, setCode]           = useState('')
  const [error, setError]         = useState('')
  const [success, setSuccess]     = useState('')
  const [loading, setLoading]     = useState(false)
  const [copied, setCopied]       = useState(false)

  const handleSendCode = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!email.trim()) { setError('Email is required'); return }

    setLoading(true)
    try {
      const res = await forgotPasswordAPI({ email: email.trim() })
      if (res.data.devCode) {
        setDevCode(res.data.devCode)
      }
      setSuccess('A 6-digit code has been sent to your email.')
      setStep('code')
    } catch (err) {
      setError(err.message || 'Failed to send reset code')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(devCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleVerifyCode = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!code.trim() || code.length !== 6) { setError('Enter the 6-digit code sent to your email'); return }

    setLoading(true)
    try {
      const res = await verifyResetCodeAPI({ email: email.trim(), code: code.trim() })
      navigate(`/reset-password/${res.data.verificationToken}`, { replace: true })
    } catch (err) {
      setError(err.message || 'Invalid or expired code')
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    setStep('email')
    setCode('')
    setError('')
    setSuccess('')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-8">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-xl mb-4 text-white">
            <ShieldCheck size={34} aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-black text-slate-800">
            {step === 'email' ? 'Forgot Password' : 'Enter Reset Code'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {step === 'email'
              ? 'Enter your email to receive a reset code'
              : `A 6-digit code was sent to ${email}`
            }
          </p>
        </div>

        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}
        {error   && <Alert type="error"   message={error}   onClose={() => setError('')}   />}

        {devCode && step === 'code' && (
          <div className="mb-4 p-4 bg-green-50 border border-green-300 rounded-xl text-center">
            <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-2">Dev Mode — Reset Code</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-3xl font-bold text-green-900 tracking-[8px] select-all">{devCode}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="p-2 rounded-md hover:bg-green-100 transition-colors"
                title="Copy code"
              >
                {copied ? <Check size={18} className="text-green-600" /> : <Copy size={18} className="text-green-700" />}
              </button>
            </div>
          </div>
        )}

        {step === 'email' ? (
          <form onSubmit={handleSendCode} noValidate className="flex flex-col gap-4">
            <FormInput
              label="Email"
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              icon={Mail}
              autoComplete="email"
            />
            <Button
              variant="primary"
              icon={Mail}
              loading={loading}
              type="submit"
              className="mt-2 w-full py-3"
            >
              Send Reset Code
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} noValidate className="flex flex-col gap-4">
            <FormInput
              label="6-Digit Code"
              type="text"
              placeholder="Enter the code from your email"
              value={code}
              onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              icon={KeyRound}
              autoComplete="off"
            />
            <Button
              variant="primary"
              icon={LockKeyhole}
              loading={loading}
              type="submit"
              className="mt-2 w-full py-3"
            >
              Verify Code
            </Button>
            <Button
              variant="secondary"
              type="button"
              onClick={handleBack}
              className="w-full py-2"
            >
              Change Email
            </Button>
          </form>
        )}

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
