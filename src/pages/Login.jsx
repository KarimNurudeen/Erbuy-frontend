import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { api, errorText } from '../api'
import { useTitle } from '../hooks'
import { useStore } from '../store'
import { ArrowLeft, KeyRound, Mail } from '../components/Icons'

const RESEND_AFTER = 45

export default function Login() {
  useTitle('Sign in')
  const { user, signIn } = useStore()
  const [sp] = useSearchParams()
  const next = sp.get('next')?.startsWith('/') ? sp.get('next') : '/account'
  const nav = useNavigate()
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [wait, setWait] = useState(0)
  const codeRef = useRef()

  useEffect(() => {
    if (!wait) return
    const t = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])
  useEffect(() => { if (step === 'code') codeRef.current?.focus() }, [step])

  if (user) return <Navigate to={next} replace />

  const requestCode = async (e) => {
    e?.preventDefault(); setBusy(true); setErr('')
    try {
      await api('/auth/request-code/', { method: 'POST', body: { email } })
      setStep('code'); setCode(''); setWait(RESEND_AFTER)
    } catch (x) { setErr(errorText(x)) } finally { setBusy(false) }
  }
  const verify = async (value = code) => {
    if (value.length !== 6 || busy) return
    setBusy(true); setErr('')
    try {
      signIn(await api('/auth/verify-code/', { method: 'POST', body: { email, code: value } }))
      nav(next, { replace: true })
    } catch (x) { setErr(errorText(x)); setCode('') } finally { setBusy(false) }
  }
  const onCode = (e) => {
    const v = e.target.value.replace(/\D/g, '').slice(0, 6)
    setCode(v)
    if (v.length === 6) verify(v)
  }

  return (
    <div className="auth-stage">
      <div className="auth-card">
        <div className="auth-form">
          {step === 'email' ? (
            <form onSubmit={requestCode}>
              <h1>Sign in</h1>
              <p className="muted">New or returning — enter your email and we'll send you a 6-digit code. No password needed.</p>
              <label className="auth-input">
                <Mail size={18} strokeWidth={1.6} />
                <input type="email" required autoComplete="email" autoFocus placeholder="Email address" aria-label="Email address"
                       value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              {err && <p className="notice err">{err}</p>}
              <button className="btn dark" disabled={busy}>{busy ? 'Sending…' : 'Email me a code'}</button>
              <div className="auth-or"><span>or</span></div>
              <Link className="btn soft" to="/account#track">Track an order without signing in</Link>
              <p className="muted small">Checked out as a guest before? Orders placed with this email are added to your account when you sign in.</p>
            </form>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); verify() }}>
              <h1>Check your email</h1>
              <p className="muted">We sent a 6-digit code to <b>{email}</b>. It expires in 10 minutes.</p>
              <label className="auth-input">
                <KeyRound size={18} strokeWidth={1.6} />
                <input ref={codeRef} className="code-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6}
                       placeholder="••••••" value={code} onChange={onCode} aria-label="6-digit code" />
              </label>
              {err && <p className="notice err">{err}</p>}
              <button className="btn dark" disabled={busy || code.length !== 6}>{busy ? 'Checking…' : 'Sign in'}</button>
              <p className="muted small">
                Didn't get it? Check spam, or{' '}
                {wait ? <span>resend in {wait}s</span> : <button type="button" className="link" onClick={requestCode}>send a new code</button>}
              </p>
              <button type="button" className="back-link" onClick={() => { setStep('email'); setErr('') }}><ArrowLeft size={16} /> Use a different email</button>
            </form>
          )}
        </div>
        <div className="auth-art" aria-hidden="true"><img src="/img/login-art.jpg" alt="" /></div>
      </div>
    </div>
  )
}
