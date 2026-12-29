import { useState, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { Cloud, LogIn, LogOut, RefreshCw, UserCircle2, UserPlus, WifiOff, X } from 'lucide-react';
import {
  getDisplayUsernameFromUser,
  getSupabaseClient,
  resolveAuthIdentity,
} from '../game/supabase';

interface AuthModalProps {
  user: User | null;
  isOnline: boolean;
  cloudSyncing: boolean;
  lastCloudSyncLabel: string | null;
  onClose: () => void;
  onAuthChange: (user: User | null) => void;
  onManualSync: () => void;
}

export function AuthModal({
  user,
  isOnline,
  cloudSyncing,
  lastCloudSyncLabel,
  onClose,
  onAuthChange,
  onManualSync,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const resolved = resolveAuthIdentity(identifier);
    if (!resolved.ok) {
      setError(resolved.error);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const client = getSupabaseClient();
    if (!client) {
      setError(
        'Supabase browser CDN script (@supabase/supabase-js@2) has not loaded yet. Check internet connectivity or ad-blockers.'
      );
      return;
    }

    const { email, displayUsername } = resolved.identity;
    setSubmitting(true);
    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await client.auth.signUp({
          email,
          password,
          options: {
            data: {
              username: displayUsername,
            },
          },
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        if (data.user && data.session) {
          onAuthChange(data.user);
          setStatusMessage(`Welcome, ${displayUsername}! Cloud save enabled.`);
          setIdentifier('');
          setPassword('');
        } else {
          setStatusMessage(
            resolved.identity.isEmail
              ? `Account created for ${displayUsername}. Check your email to confirm, then log in.`
              : `Account created for ${displayUsername}. You can now log in.`
          );
          setMode('login');
          setPassword('');
        }
      } else {
        const { data, error: signInError } = await client.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          setError(signInError.message);
          return;
        }
        onAuthChange(data.user);
        setStatusMessage(`Signed in as ${getDisplayUsernameFromUser(data.user)}.`);
        setIdentifier('');
        setPassword('');
      }
    } catch (err) {
      const exactMessage =
        err instanceof Error && err.message
          ? err.message
          : String(err);
      setError(exactMessage || 'Unknown request error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setError(null);
    setStatusMessage(null);
    const client = getSupabaseClient();
    if (!client) {
      onAuthChange(null);
      return;
    }
    setSubmitting(true);
    try {
      await client.auth.signOut();
      onAuthChange(null);
      setStatusMessage('Signed out. Local Solo Play remains saved on this device.');
    } catch (err) {
      const exactMessage =
        err instanceof Error && err.message
          ? err.message
          : String(err);
      setError(exactMessage || 'Could not sign out right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeUsername = getDisplayUsernameFromUser(user);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-sm">
      <div className="pixel-panel w-full max-w-md flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b-2 border-sky-400/30 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <UserCircle2 className="w-6 h-6 text-cyan-300 shrink-0" />
            <div>
              <h2 className="font-pixel text-base sm:text-lg text-sky-100">
                {user ? 'Ranger Account' : mode === 'signup' ? 'Sign Up' : 'Log In'}
              </h2>
              <p className="text-xs text-slate-300">
                {user ? 'Automatic Cloud Save enabled' : 'Username-only or email login'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="pixel-btn min-w-[44px] min-h-[44px] flex items-center justify-center bg-slate-800 border-slate-500 text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="modal-scroll p-5 flex flex-col gap-4 overflow-y-auto">
          {!isOnline && (
            <div className="px-3.5 py-2.5 bg-slate-900 border border-slate-500 flex items-center gap-2.5 text-xs text-slate-200">
              <WifiOff className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Offline — Internet Required. Solo Play continues using local saves.</span>
            </div>
          )}

          {user ? (
            <>
              <div className="p-4 bg-slate-900/90 border-2 border-cyan-400/45 flex items-center gap-3">
                <UserCircle2 className="w-10 h-10 text-cyan-300 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Logged In As
                  </div>
                  <div className="font-pixel text-base text-white truncate">
                    {activeUsername}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-300">
                    <Cloud className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {cloudSyncing
                        ? 'Syncing cloud save...'
                        : lastCloudSyncLabel || 'Auto-syncs after runs & shop purchases'}
                    </span>
                  </div>
                </div>
              </div>

              {statusMessage && (
                <div className="px-3.5 py-2.5 bg-emerald-950/80 border border-emerald-400/60 text-xs font-medium text-emerald-200">
                  {statusMessage}
                </div>
              )}

              {error && (
                <div className="px-3.5 py-2.5 bg-rose-950/80 border border-rose-400/70 text-xs font-medium text-rose-200">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={cloudSyncing || submitting}
                  onClick={onManualSync}
                  className="pixel-btn min-h-[50px] px-4 flex items-center justify-center gap-2 bg-cyan-400 border-sky-100 text-slate-950 font-pixel text-xs cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${cloudSyncing ? 'animate-spin' : ''}`} />
                  <span>Sync Now</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSignOut}
                  className="pixel-btn min-h-[50px] px-4 flex items-center justify-center gap-2 bg-rose-500/90 border-rose-200 text-white font-pixel text-xs cursor-pointer disabled:opacity-60"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{submitting ? 'Signing Out...' : 'Sign Out'}</span>
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Mode Switch Tabs */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                    setStatusMessage(null);
                  }}
                  className={`pixel-btn min-h-[46px] px-3 flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer ${
                    mode === 'login'
                      ? 'bg-cyan-400 border-sky-100 text-slate-950'
                      : 'bg-slate-900 border-slate-600 text-slate-200'
                  }`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>Log In</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                    setStatusMessage(null);
                  }}
                  className={`pixel-btn min-h-[46px] px-3 flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-cyan-400 border-sky-100 text-slate-950'
                      : 'bg-slate-900 border-slate-600 text-slate-200'
                  }`}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Sign Up</span>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="zi-auth-identifier"
                    className="text-xs font-semibold tracking-wide text-sky-100"
                  >
                    Username or Email
                  </label>
                  <input
                    id="zi-auth-identifier"
                    type="text"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="CryoRanger or you@example.com"
                    className="w-full min-h-[48px] px-3.5 bg-slate-950 border-2 border-slate-600 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-slate-500"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="zi-auth-password"
                    className="text-xs font-semibold tracking-wide text-sky-100"
                  >
                    Password
                  </label>
                  <input
                    id="zi-auth-password"
                    type="password"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full min-h-[48px] px-3.5 bg-slate-950 border-2 border-slate-600 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-slate-500"
                  />
                </div>

                {error && (
                  <div className="px-3.5 py-2.5 bg-rose-950/85 border border-rose-400/75 text-xs font-medium text-rose-200 leading-snug">
                    {error}
                  </div>
                )}

                {statusMessage && (
                  <div className="px-3.5 py-2.5 bg-emerald-950/85 border border-emerald-400/70 text-xs font-medium text-emerald-200 leading-snug">
                    {statusMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="pixel-btn mt-1 min-h-[54px] px-6 flex items-center justify-center gap-2 bg-cyan-400 border-sky-100 text-slate-950 font-pixel text-sm cursor-pointer disabled:opacity-50"
                >
                  {mode === 'signup' ? (
                    <UserPlus className="w-4 h-4" />
                  ) : (
                    <LogIn className="w-4 h-4" />
                  )}
                  <span>
                    {submitting
                      ? mode === 'signup'
                        ? 'Creating...'
                        : 'Signing In...'
                      : mode === 'signup'
                        ? 'Create Account'
                        : 'Log In'}
                  </span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
