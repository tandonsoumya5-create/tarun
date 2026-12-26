import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Loader2, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useApp } from '../contexts/AppContext';

export const AdminLoginPage: React.FC = () => {
  const {
    authReady,
    user,
    isAdmin,
    adminChecking,
    signInWithGoogle,
    signInWithEmail,
    sendResetEmail,
    signOutUser,
  } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'google' | 'email' | 'reset'>('google');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (authReady && !adminChecking && user && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [authReady, adminChecking, user, isAdmin, navigate]);

  const handleGoogleLogin = async () => {
    setError(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (msg.includes('unauthorized-domain')) {
        setError(
          `This domain (${window.location.hostname}) is not authorized yet in Firebase Authentication. Add it under Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signInWithEmail(email.trim(), password);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      if (msg.includes('operation-not-allowed')) {
        setError(
          'Email/Password provider is not enabled in Firebase Console yet. Use Google Sign-In or enable Email/Password under Firebase Console → Authentication → Sign-in method.'
        );
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await sendResetEmail(email.trim());
      setInfo('If an Email/Password account exists for this address, a password reset link has been sent.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset email.');
    } finally {
      setBusy(false);
    }
  };

  if (authReady && !adminChecking && user && !isAdmin) {
    return (
      <>
        <SeoHead title="Admin Access Required" description="Protected admin portal." />
        <div className="min-h-[70vh] bg-[#E8F2F5]/60 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="font-editorial text-2xl font-semibold text-[#102B46] mb-2">
              Admin Authorization Required
            </h1>
            <p className="text-sm text-slate-600 mb-4 leading-relaxed">
              Signed in as <span className="font-medium text-[#102B46]">{user.email}</span>, which does not currently have admin privileges for this portal.
            </p>
            <p className="text-xs text-slate-500 mb-6">
              Sign in with the authorized administrator account or ask an existing admin to add your UID (<span className="font-mono">{user.uid}</span>) in Settings → Team Access.
            </p>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SeoHead
        title="Admin Login"
        description="Secure administrator login for Tandon Finance & Insurance CRM and CMS."
      />

      <div className="min-h-[75vh] bg-[#E8F2F5]/60 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8">
          <div className="flex items-center gap-2.5 text-[#176B87] text-sm font-medium mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Protected Portal</span>
          </div>
          <h1 className="font-editorial text-3xl font-semibold text-[#102B46] mb-2">
            Admin Sign In
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Access lead management, customer records, follow-ups, blog publishing, and website settings.
          </p>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('google');
                setError(null);
              }}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                mode === 'google' ? 'bg-white text-[#102B46] shadow-sm' : 'text-slate-600'
              }`}
            >
              Google Sign-In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('email');
                setError(null);
              }}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                mode === 'email' ? 'bg-white text-[#102B46] shadow-sm' : 'text-slate-600'
              }`}
            >
              Email &amp; Password
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('reset');
                setError(null);
              }}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                mode === 'reset' ? 'bg-white text-[#102B46] shadow-sm' : 'text-slate-600'
              }`}
            >
              Reset
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed">
              {error}
            </div>
          )}

          {info && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 leading-relaxed">
              {info}
            </div>
          )}

          {mode === 'google' && (
            <div className="space-y-4">
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleLogin}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] disabled:opacity-60 transition-colors"
              >
                {busy ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <KeyRound className="w-4 h-4" />
                )}
                Continue with Google
              </button>
              <p className="text-xs text-slate-500 leading-relaxed">
                Sign in with your verified administrator Google account to open the dashboard.
              </p>
            </div>
          )}

          {mode === 'email' && (
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-sm font-medium text-[#102B46] mb-1">
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label htmlFor="admin-pass" className="block text-sm font-medium text-[#102B46] mb-1">
                  Password
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] disabled:opacity-60"
              >
                {busy ? 'Signing In...' : 'Sign In with Email'}
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-sm font-medium text-[#102B46] mb-1">
                  Account Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 bg-[#102B46] text-white text-sm font-medium rounded-lg hover:bg-[#176B87] disabled:opacity-60"
              >
                {busy ? 'Sending...' : 'Send Password Reset Email'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
};
