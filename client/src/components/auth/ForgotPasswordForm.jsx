import { useEffect, useState } from 'react';
import { Mail, KeyRound, Lock, ArrowRight, Loader2, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import { Button } from '../ui/Button';

export function ForgotPasswordForm() {
  const { authEmail, setAuthModalMode } = useAuth();

  const [step, setStep] = useState('request'); // 'request' | 'reset' | 'done'
  const [email, setEmail] = useState(() => authEmail || '');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const res = await authAPI.forgotPassword({ email: email.trim() });
      setInfoMsg(res.message || 'Check your email for a 6-digit reset code.');
      setResendCooldown(60);
      setStep('reset');
    } catch (err) {
      setError(err.message || 'Could not send reset code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (resendCooldown > 0 || isSubmitting) return;
    setError('');
    setIsSubmitting(true);
    try {
      await authAPI.forgotPassword({ email: email.trim() });
      setInfoMsg('A new 6-digit reset code has been sent to your email.');
      setResendCooldown(60);
    } catch (err) {
      setError(err.message || 'Could not resend reset code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await authAPI.resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      setStep('done');
    } catch (err) {
      setError(err.message || 'Invalid or expired reset code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 'done') {
    return (
      <div className="py-2 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-brand-green/30 bg-brand-green/10 text-brand-green">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="text-2xl font-bold tracking-tight text-white">Password updated!</h3>
        <p className="mt-1.5 text-sm text-white/60">
          You can now sign in with your new password.
        </p>
        <Button
          type="button"
          onClick={() => setAuthModalMode('login')}
          className="mt-6 w-full"
          size="md"
        >
          Back to Log In
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-2xl font-bold tracking-tight text-white">
          {step === 'request' ? 'Forgot password?' : 'Reset your password'}
        </h3>
        <p className="mt-1 text-sm text-white/60">
          {step === 'request'
            ? "Enter your account email and we'll send you a 6-digit reset code."
            : 'Enter the 6-digit code from your email and choose a new password.'}
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-brand-pink/30 bg-brand-pink/10 p-3 text-xs text-brand-pink">
          {error}
        </div>
      )}

      {infoMsg && step === 'reset' && (
        <div className="mb-4 rounded-xl border border-brand-green/30 bg-brand-green/10 p-3 text-xs text-brand-green">
          {infoMsg}
        </div>
      )}

      {step === 'request' ? (
        <form onSubmit={handleRequestCode} className="space-y-4">
          <div>
            <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-medium text-white/70">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" aria-hidden="true" />
              <input
                id="forgot-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full rounded-xl border border-white/10 bg-navy-900/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/30 focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-pink"
              />
            </div>
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full !mt-6" size="md">
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Sending code…
              </>
            ) : (
              <>
                Send Reset Code
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label htmlFor="reset-otp" className="mb-1.5 block text-xs font-medium text-white/70">
              6-Digit Code
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" aria-hidden="true" />
              <input
                id="reset-otp"
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full rounded-xl border border-white/10 bg-navy-900/60 py-2.5 pl-10 pr-4 font-mono text-sm tracking-[0.35em] text-white placeholder-white/30 focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-pink"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reset-new-password" className="mb-1.5 block text-xs font-medium text-white/70">
              New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" aria-hidden="true" />
              <input
                id="reset-new-password"
                type={showPasswords ? 'text' : 'password'}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-xl border border-white/10 bg-navy-900/60 py-2.5 pl-10 pr-10 text-sm text-white placeholder-white/30 focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-pink"
              />
              <button
                type="button"
                onClick={() => setShowPasswords((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 transition-colors hover:text-white"
                aria-label="Toggle password visibility"
              >
                {showPasswords ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="reset-confirm-password" className="mb-1.5 block text-xs font-medium text-white/70">
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" aria-hidden="true" />
              <input
                id="reset-confirm-password"
                type={showPasswords ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full rounded-xl border border-white/10 bg-navy-900/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/30 focus-visible:border-brand-pink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-pink"
              />
            </div>
          </div>

          <Button type="submit" disabled={otp.length !== 6 || isSubmitting} className="w-full !mt-6" size="md">
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Resetting…
              </>
            ) : (
              <>
                Reset Password
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </Button>
          <div className="flex items-center justify-between pt-1 text-xs text-white/50">
            <button
              type="button"
              onClick={() => {
                setStep('request');
                setError('');
              }}
              className="transition-colors hover:text-white"
            >
              ← Change email
            </button>

            <button
              type="button"
              disabled={resendCooldown > 0 || isSubmitting}
              onClick={handleResendCode}
              className="font-medium text-brand-pink hover:underline disabled:no-underline disabled:opacity-40"
            >
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 text-center text-xs text-white/50">
        Remember your password?{' '}
        <button
          type="button"
          onClick={() => setAuthModalMode('login')}
          className="font-semibold text-brand-pink hover:underline"
        >
          Back to Log In
        </button>
      </div>
    </div>
  );
}