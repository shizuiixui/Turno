import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Loader2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

export function LoginForm() {
  const navigate = useNavigate();
  const { login, setAuthModalMode, setAuthEmail } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const res = await login(email, password);
      if (res.user?.apartmentId) {
        navigate('/dashboard');
      } else {
        navigate('/onboarding');
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password');
      if (err.message && err.message.toLowerCase().includes('not verified')) {
        setAuthEmail(email);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-2xl font-bold tracking-tight text-white">Welcome back</h3>
        <p className="mt-1 text-sm text-white/60">
          Log in to manage your apartment chores & restocks.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-brand-pink/30 bg-brand-pink/10 p-3 text-xs text-brand-pink">
          {error}
          {error.toLowerCase().includes('not verified') && (
            <button
              type="button"
              onClick={() => setAuthModalMode('verify-otp')}
              className="ml-2 font-semibold underline hover:text-white"
            >
              Enter verification code
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-white/70 mb-1.5">Email</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full rounded-xl border border-white/10 bg-navy-900/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/30 focus:border-brand-pink focus:outline-none focus:ring-1 focus:ring-brand-pink"
            />
          </div>
        </div>

                        <div>
          <label className="mb-1.5 block text-xs font-medium text-white/70">Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-white/10 bg-navy-900/60 py-2.5 pl-10 pr-10 text-sm text-white placeholder-white/30 focus:border-brand-pink focus:outline-none focus:ring-1 focus:ring-brand-pink"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 transition-colors hover:text-white"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                if (email.trim()) setAuthEmail(email.trim());
                setAuthModalMode('forgot-password');
              }}
              className="text-xs font-medium text-brand-pink hover:underline"
            >
              Forgot password?
            </button>
          </div>
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full !mt-6" size="md">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Log In 
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-6 text-center text-xs text-white/50">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          onClick={() => setAuthModalMode('register')}
          className="font-semibold text-brand-pink hover:underline"
        >
          Create an account
        </button>
      </div>
    </div>
  );
}