import { FormEvent, useState } from 'react';
import { CAMPUS_OPTIONS } from '../data/defaults';
import type { UserProfile } from '../types/campusPulse';
import { CampusPulseEmblem } from './BrandMark';

interface LoginViewProps {
  onAuthenticated: (profile: UserProfile, remember: boolean, isNewAccount: boolean) => void;
}

export function LoginView({ onAuthenticated }: LoginViewProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('rohan.21bce1042@iitd.ac.in');
  const [campusId, setCampusId] = useState('iitd');
  const [password, setPassword] = useState('campus@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setForgotNotice(null);

    const trimmedId = identifier.trim();
    if (!trimmedId) {
      setErrorMsg(
        mode === 'signup'
          ? 'Please enter your student email address.'
          : 'Please enter your College Roll ID or student email.'
      );
      return;
    }

    if (!password || password.length < 4) {
      setErrorMsg('Password must be at least 4 characters.');
      return;
    }

    if (mode === 'signup') {
      const trimmedName = fullName.trim();
      if (!trimmedName) {
        setErrorMsg('Please enter your official full name.');
        return;
      }
      const campus = CAMPUS_OPTIONS.find((c) => c.value === campusId) ?? CAMPUS_OPTIONS[0];
      const parts = trimmedName.split(/\s+/);
      const displayName =
        parts.length > 1 ? `${parts[0]} ${parts[1][0].toUpperCase()}.` : parts[0];

      onAuthenticated(
        {
          name: displayName,
          emailOrRollId: trimmedId,
          campusId: campus.value,
          campusLabel: campus.short,
          hostelOrRoute: campus.hostel,
        },
        rememberDevice,
        true
      );
      return;
    }

    // Returning login mode
    const inferredName = trimmedId.toLowerCase().includes('rohan')
      ? 'Rohan S.'
      : trimmedId.includes('@')
      ? trimmedId
          .split('@')[0]
          .split('.')[0]
          .replace(/^\w/, (c) => c.toUpperCase())
      : `Student ${trimmedId.slice(0, 6).toUpperCase()}`;

    onAuthenticated(
      {
        name: inferredName,
        emailOrRollId: trimmedId,
        campusId: 'iitd',
        campusLabel: 'IIT Delhi',
        hostelOrRoute: 'Karakoram',
      },
      rememberDevice,
      false
    );
  };

  const handleGoogleEduQuickLogin = () => {
    setErrorMsg(null);
    setForgotNotice(null);
    const campus = CAMPUS_OPTIONS.find((c) => c.value === campusId) ?? CAMPUS_OPTIONS[0];
    onAuthenticated(
      {
        name: mode === 'signup' && fullName.trim() ? fullName.trim() : 'Rohan S.',
        emailOrRollId: 'rohan.s@iitd.ac.in',
        campusId: campus.value,
        campusLabel: campus.short,
        hostelOrRoute: campus.hostel,
      },
      rememberDevice,
      mode === 'signup'
    );
  };

  const handleForgotPassword = () => {
    setErrorMsg(null);
    const target = identifier.trim() || 'your registered .edu / .ac.in email';
    setForgotNotice(`Password reset instructions sent to ${target}.`);
  };

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased min-h-screen flex items-center justify-center p-gutter overflow-x-hidden">
      <main className="w-full max-w-lg bg-surface">
        <div className="flex flex-col w-full relative">
          {/* Soft Ambient Glowing Decorative Orbs */}
          <div className="absolute -top-16 -left-12 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/3 -right-16 w-72 h-72 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 left-1/4 w-80 h-80 bg-primary-fixed-dim/20 rounded-full blur-3xl pointer-events-none" />

          {/* Main Card Container */}
          <div className="relative w-full bg-surface-container-lowest rounded-xl shadow-xl p-space-md sm:p-space-lg flex flex-col space-y-space-md">
            {/* Brand Emblem & Identity */}
            <div className="flex flex-col items-center text-center space-y-space-xs pt-space-xs">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center rounded-xl bg-surface-container-low p-2 shadow-sm overflow-hidden">
                <CampusPulseEmblem className="w-full h-full object-contain rounded-lg" />
              </div>
              <div className="flex flex-col items-center mt-space-xs">
                <span className="font-headline-lg text-on-surface tracking-tight flex items-center gap-0.5">
                  Campus<span className="text-secondary">Pulse</span>
                </span>
                <p className="font-body-sm text-on-surface-variant max-w-xs mt-1 leading-snug">
                  Know where every rupee goes—build smart habits before your wallet runs dry.
                </p>
              </div>
            </div>

            {/* Segmented Control (Toggle: Log In / Create Account) */}
            <div className="bg-surface-container-high p-1 rounded-xl flex items-center relative select-none">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setForgotNotice(null);
                }}
                className={`flex-1 py-2 text-center rounded-lg font-label-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'login'
                    ? 'bg-surface-container-lowest text-primary shadow-sm font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface font-medium'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                  setForgotNotice(null);
                }}
                className={`flex-1 py-2 text-center rounded-lg font-label-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-surface-container-lowest text-primary shadow-sm font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface font-medium'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Feedback Messages */}
            {errorMsg && (
              <div
                role="alert"
                className="bg-error-container text-on-error-container rounded-lg px-3.5 py-2.5 text-body-sm flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                <span>{errorMsg}</span>
              </div>
            )}
            {forgotNotice && (
              <div
                role="status"
                className="bg-secondary-container/40 text-on-secondary-container rounded-lg px-3.5 py-2.5 text-body-sm flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px] shrink-0 text-secondary">
                  mark_email_read
                </span>
                <span>{forgotNotice}</span>
              </div>
            )}

            {/* Auth Form */}
            <form className="flex flex-col space-y-space-md" onSubmit={handleSubmit}>
              {/* Full Name (Shown in Sign Up) */}
              {mode === 'signup' && (
                <div className="flex flex-col space-y-1">
                  <label
                    className="font-label-md text-on-surface font-semibold flex items-center justify-between"
                    htmlFor="student-name"
                  >
                    <span>Full Name</span>
                    <span className="text-on-surface-variant text-[11px] font-normal">
                      Official college ID
                    </span>
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3.5 text-outline text-[20px] pointer-events-none">
                      badge
                    </span>
                    <input
                      id="student-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full bg-surface-container-low text-on-surface placeholder:text-outline font-body-md rounded-lg pl-11 pr-4 py-2.5 outline-none transition focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              )}

              {/* Roll ID / Email Input */}
              <div className="flex flex-col space-y-1">
                <label
                  className="font-label-md text-on-surface font-semibold flex items-center justify-between"
                  htmlFor="identifier-input"
                >
                  <span>
                    {mode === 'signup'
                      ? 'Student Email Address'
                      : 'College Roll ID or Student Email'}
                  </span>
                  <span className="text-secondary font-label-md font-semibold">.edu verified</span>
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3.5 text-outline text-[20px] pointer-events-none">
                    alternate_email
                  </span>
                  <input
                    id="identifier-input"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="student@iitd.ac.in or 21BCE1042"
                    className="w-full bg-surface-container-low text-on-surface placeholder:text-outline font-body-md rounded-lg pl-11 pr-4 py-2.5 outline-none transition focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* Campus Select (Visible on Sign Up) */}
              {mode === 'signup' && (
                <div className="flex flex-col space-y-1">
                  <label
                    className="font-label-md text-on-surface font-semibold"
                    htmlFor="campus-select"
                  >
                    Select Your Campus / University
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3.5 text-outline text-[20px] pointer-events-none">
                      school
                    </span>
                    <select
                      id="campus-select"
                      value={campusId}
                      onChange={(e) => setCampusId(e.target.value)}
                      className="w-full bg-surface-container-low text-on-surface font-body-md rounded-lg pl-11 pr-8 py-2.5 outline-none transition appearance-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
                    >
                      {CAMPUS_OPTIONS.map((campus) => (
                        <option key={campus.value} value={campus.value}>
                          {campus.label}
                        </option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined absolute right-3 text-outline text-[20px] pointer-events-none">
                      arrow_drop_down
                    </span>
                  </div>
                </div>
              )}

              {/* Password Input */}
              <div className="flex flex-col space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    className="font-label-md text-on-surface font-semibold"
                    htmlFor="password-input"
                  >
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="font-label-md text-primary hover:underline font-semibold cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3.5 text-outline text-[20px] pointer-events-none">
                    lock
                  </span>
                  <input
                    id="password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-surface-container-low text-on-surface placeholder:text-outline font-body-md rounded-lg pl-11 pr-11 py-2.5 outline-none transition focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
                  />
                  <button
                    type="button"
                    aria-label="Toggle password visibility"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 text-outline hover:text-on-surface flex items-center justify-center p-1 rounded transition cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Utilities: Remember device & SSL */}
              <div className="flex items-center justify-between text-body-sm pt-0.5">
                <label className="flex items-center space-x-2 cursor-pointer select-none text-on-surface-variant hover:text-on-surface">
                  <input
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={(e) => setRememberDevice(e.target.checked)}
                    className="rounded w-4 h-4 text-primary accent-primary cursor-pointer focus:ring-0"
                  />
                  <span>Remember this device</span>
                </label>
                <span className="inline-flex items-center gap-1.5 font-label-md text-secondary">
                  <span className="material-symbols-outlined text-[15px]">shield_lock</span>
                  <span>256-Bit SSL</span>
                </span>
              </div>

              {/* Primary Action Button */}
              <button
                type="submit"
                className="w-full bg-primary-container text-on-primary font-label-lg py-3 rounded-lg flex items-center justify-center gap-2 shadow-md hover:opacity-95 active:scale-[0.99] transition duration-150 cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">lock_open</span>
                <span>
                  {mode === 'signup' ? 'Create Free Campus Account' : 'Log In to CampusPulse'}
                </span>
              </button>

              {/* Security / SSO Micro Note */}
              <div className="flex items-center justify-center gap-1.5 text-on-surface-variant font-label-md bg-surface-container-low py-1.5 px-3 rounded-lg mx-auto">
                <span className="material-symbols-outlined text-[15px] text-secondary">
                  verified_user
                </span>
                <span>Protected with College Edu SSO &amp; 256-bit encryption</span>
              </div>
            </form>

            {/* Divider */}
            <div className="relative flex items-center justify-center my-1">
              <div className="w-full h-px bg-surface-container-high" />
              <span className="absolute bg-surface-container-lowest px-3 font-label-md text-on-surface-variant uppercase tracking-wider">
                Or quick sign in with
              </span>
            </div>

            {/* College Google ID Button */}
            <button
              type="button"
              onClick={handleGoogleEduQuickLogin}
              className="w-full bg-surface-container text-on-surface hover:bg-surface-container-high py-2.5 px-4 rounded-lg font-label-lg flex items-center justify-center gap-2.5 transition active:scale-[0.99] cursor-pointer whitespace-nowrap"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  fill="#EA4335"
                />
              </svg>
              <span>College Google ID (.ac.in / .edu)</span>
            </button>

            {/* Social Proof Micro-Card */}
            <div className="bg-surface-container-low rounded-xl p-space-sm flex flex-col space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="material-symbols-outlined text-secondary text-[16px]">
                    groups
                  </span>
                  <span className="font-label-md text-on-surface font-semibold">
                    Joined by 14,200+ students across India
                  </span>
                </div>
                <span className="font-label-md text-on-surface-variant font-medium whitespace-nowrap">
                  80+ Campuses
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-label-md text-on-surface-variant">
                <span>IIT Delhi</span>
                <span aria-hidden="true">·</span>
                <span>BITS Pilani</span>
                <span aria-hidden="true">·</span>
                <span>Delhi Univ</span>
                <span aria-hidden="true">·</span>
                <span>NITs</span>
                <span aria-hidden="true">·</span>
                <span className="text-secondary font-semibold">+76 more</span>
              </div>
            </div>

            {/* Student Pro-Tip Accent Note */}
            <div className="bg-secondary-container/25 text-on-secondary-fixed-variant rounded-lg p-2.5 flex items-start space-x-2 text-body-sm">
              <span className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5">
                lightbulb
              </span>
              <p className="leading-tight">
                <strong className="font-semibold">Pro tip:</strong> Hosteler managing mess deposits
                or Day Scholar splitting petrol &amp; canteen bills? Custom budget templates await
                inside.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
