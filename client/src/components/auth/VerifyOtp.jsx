import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

export function VerifyOtpForm() {
  const navigate = useNavigate();
  const { authEmail, verifyOTP, resendOTP, setAuthModalMode } = useAuth();

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(60);

  // 60-second cooldown timer for resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const res = await verifyOTP(authEmail, otp);
      if (res.user?.apartmentId) {
        navigate('/dashboard');
      } else {
        navigate('/onboarding');
      }
    } catch (err) {
      setError(err.message || 'Invalid or expired verification code');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isSubmitting) return;
    setError('');
    setSuccessMsg('');
    setIsSubmitting(true);
    try {
      await resendOTP(authEmail);
      setSuccessMsg('New 6-digit code sent to your email!');
      setResendCooldown(60);
    } catch (err) {
      setError(err.message || 'Failed to resend code');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-brand-pink/30 bg-brand-pink/10 text-brand-pink">
          <KeyRound className="h-6 w-6 stroke-[2]" />
        </div>
        <h3 className="text-2xl font-bold tracking-tight text-white">Enter 6-digit Code</h3>
        <p className="mt-1 text-xs text-white/60">
          We sent a verification code to <span className="font-semibold text-white">{authEmail}</span>
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-brand-pink/30 bg-brand-pink/10 p-3 text-xs text-brand-pink text-center">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="mb-4 flex items-center justify-center gap-2 rounded-xl border border-brand-green/30 bg-brand-green/10 p-3 text-xs text-brand-green text-center">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {successMsg}
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-5">
        <div>
          <input
            type="text"
            required
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="000000"
            autoFocus
            className="w-full text-center font-mono text-3xl font-bold tracking-[0.45em] rounded-xl border border-white/15 bg-navy-900 py-3 text-white placeholder-white/20 focus:border-brand-pink focus:outline-none focus:ring-2 focus:ring-brand-pink/30"
          />
          <p className="mt-2 text-center text-[11px] text-white/40">
            Tabular numbers • Code expires in 1 hour
          </p>
        </div>

        <Button type="submit" disabled={otp.length !== 6 || isSubmitting} className="w-full" size="md">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying...
            </>
          ) : (
            <>
              Verify & Enter Turno
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-between text-xs text-white/50">
        <button
          type="button"
          onClick={() => setAuthModalMode('register')}
          className="hover:text-white transition-colors"
        >
          ← Change email
        </button>

        <button
          type="button"
          disabled={resendCooldown > 0 || isSubmitting}
          onClick={handleResend}
          className="font-medium text-brand-pink hover:underline disabled:opacity-40 disabled:no-underline"
        >
          {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
        </button>
      </div>
    </div>
  );
}