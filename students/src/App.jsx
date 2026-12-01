import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { auth } from './services/firebase.js'

function authError(error) {
  const messages = {
    'auth/email-already-in-use': 'An account already uses this email. Try logging in instead.',
    'auth/invalid-credential': 'That email and password combination was not recognized.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/operation-not-allowed': 'Email and password sign-in is not enabled for this Firebase project.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
    'auth/weak-password': 'Choose a password with at least six characters.',
  }
  return messages[error.code] || 'We could not complete that request. Please try again.'
}

function App() {
  const [mode, setMode] = useState(
    new URLSearchParams(window.location.search).get('mode') === 'signup' ? 'signup' : 'login',
  )
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [user, setUser] = useState(null)
  const [checkingUser, setCheckingUser] = useState(true)

  useEffect(
    () =>
      onAuthStateChanged(auth, (nextUser) => {
        setUser(nextUser)
        setCheckingUser(false)
      }),
    [],
  )

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
    const url = new URL(window.location.href)
    if (nextMode === 'signup') url.searchParams.set('mode', 'signup')
    else url.searchParams.delete('mode')
    window.history.replaceState({}, '', url)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      if (mode === 'signup') {
        await createUserWithEmailAndPassword(auth, email.trim(), password)
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password)
      }
    } catch (caughtError) {
      console.error('Authentication failed:', caughtError)
      setError(authError(caughtError))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLogout() {
    await signOut(auth)
  }

  if (checkingUser) {
    return (
      <main className="loading-page" aria-label="Loading">
        <div className="loading-mark">s.</div>
      </main>
    )
  }

  if (user) {
    return (
      <main className="account-page">
        <header className="account-header">
          <a className="brand" href="/">
            <span className="brand-mark">s.</span>
            <span>studynote</span>
          </a>
          <button className="logout-button" type="button" onClick={handleLogout}>
            Log out
          </button>
        </header>
        <section className="welcome-card">
          <span className="eyebrow">YOUR STUDY SPACE</span>
          <h1>Welcome to your notes.</h1>
          <p>You are signed in as <strong>{user.email}</strong>.</p>
        </section>
      </main>
    )
  }

  const signingUp = mode === 'signup'

  return (
    <main className="auth-page">
      <aside className="auth-decoration">
        <div className="auth-decoration-inner">
          <span className="eyebrow">YOUR STUDY SPACE</span>
          <h2>Good notes make room for great ideas.</h2>
          <p>Keep the little details close. Your next big “aha” might start right here.</p>
          <div className="auth-decoration-mark">s.</div>
        </div>
      </aside>

      <section className="auth-panel" aria-labelledby="auth-title">
        <a className="brand auth-brand" href="/">
          <span className="brand-mark">s.</span>
          <span>studynote</span>
        </a>

        <div className="auth-form-wrap">
          <span className="eyebrow">{signingUp ? 'A fresh page' : 'Welcome back'}</span>
          <h1 id="auth-title">{signingUp ? 'Create your account' : 'Log in to your notes'}</h1>
          <p className="auth-intro">
            {signingUp ? 'Start collecting the things you learn.' : 'Your notebook has been waiting for you.'}
          </p>

          <div className="auth-tabs" aria-label="Choose sign-in mode" role="tablist">
            <button
              aria-selected={!signingUp}
              className={`auth-tab${signingUp ? '' : ' active'}`}
              onClick={() => changeMode('login')}
              role="tab"
              type="button"
            >
              Log in
            </button>
            <button
              aria-selected={signingUp}
              className={`auth-tab${signingUp ? ' active' : ''}`}
              onClick={() => changeMode('signup')}
              role="tab"
              type="button"
            >
              Sign up
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="email">Email address</label>
            <input
              autoComplete="email"
              id="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@school.edu"
              required
              type="email"
              value={email}
            />

            <label htmlFor="password">Password</label>
            <input
              autoComplete={signingUp ? 'new-password' : 'current-password'}
              id="password"
              minLength="6"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 6 characters"
              required
              type="password"
              value={password}
            />

            {error && <p className="form-alert" role="alert">{error}</p>}

            <button className="submit-button" disabled={submitting} type="submit">
              {submitting ? 'One moment…' : signingUp ? 'Create account' : 'Log in'}
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="auth-switch">
            {signingUp ? 'Already have an account?' : 'New to StudyNote?'}{' '}
            <button
              className="inline-button"
              onClick={() => changeMode(signingUp ? 'login' : 'signup')}
              type="button"
            >
              {signingUp ? 'Log in' : 'Create an account'}
            </button>
          </p>

          <p className="auth-privacy">
            Your notes belong to you. Sign in to keep them private and in sync.
          </p>
        </div>
      </section>
    </main>
  )
}

export default App
