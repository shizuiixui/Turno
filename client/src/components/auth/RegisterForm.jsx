import { useState } from 'react';
import { Mail, Lock, User as UserIcon, ArrowRight, Loader2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { isNameValid, isEmailValid, PasswordValidation, isPasswordValid, doPasswordsMatch } from './Validatons';

export function RegisterForm() {
  const { register, setAuthModalMode } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const passwordsMatch = doPasswordsMatch(password, confirmPassword);
  const isValid = isNameValid(name) && isEmailValid(email) && isPasswordValid(password) && passwordsMatch;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) {
      setError('Please satisfy all password requirements.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await register(name, email, password);
    } catch (err) {
      setError(err.message || 'Failed to create account');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-2xl font-bold tracking-tight text-white">Join Turno</h3>
        <p className="mt-1 text-sm text-white/60">
          Set up your apartment or join your roommates in 2 minutes.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-brand-pink/30 bg-brand-pink/10 p-3 text-xs text-brand-pink">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-white/70 mb-1.5">Your Name</label>
          <div className="relative">
            <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="w-full rounded-xl border border-white/10 bg-navy-900/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/30 focus:border-brand-pink focus:outline-none focus:ring-1 focus:ring-brand-pink"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-white/70 mb-1.5">Email</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@apartment4b.com"
              className="w-full rounded-xl border border-white/10 bg-navy-900/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/30 focus:border-brand-pink focus:outline-none focus:ring-1 focus:ring-brand-pink"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-white/70 mb-1.5">Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="w-full rounded-xl border border-white/10 bg-navy-900/60 py-2.5 pl-10 pr-10 text-sm text-white placeholder-white/30 focus:border-brand-pink focus:outline-none focus:ring-1 focus:ring-brand-pink"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Name Validation component */}
          {name.length === 1 && (
            <p className='mt-1 text-[11px] text-brand-pink'>Name must be at least 2 characters.</p>
          )}
          
          {/* Password Validation component */}
          <PasswordValidation password={password} />
        </div>

             <div>
       <label className="block text-xs font-medium text-white/70 mb-1.5">Confirm Password</label>
       <div className="relative">
         <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
         <input
           type={showConfirmPassword ? 'text' : 'password'}
           required
           value={confirmPassword}
           onChange={(e) => setConfirmPassword(e.target.value)}
           placeholder="Re-enter your password"
           className="w-full rounded-xl border border-white/10 bg-navy-900/60 py-2.5 pl-10 pr-10 text-sm text-white placeholder-white/30 focus:border-brand-pink focus:outline-none focus:ring-1 focus:ring-brand-pink"
         />
         <button
           type="button"
           onClick={() => setShowConfirmPassword((prev) => !prev)}
           className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
           aria-label="Toggle confirm password visibility"
         >
           {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
         </button>
       </div>

       {confirmPassword.length > 0 && !passwordsMatch && (
         <p className="mt-1.5 text-[11px] text-brand-pink">
           Passwords do not match.
         </p>
       )}
     </div>

        <Button
          type="submit"
          disabled={!isValid || isSubmitting}
          className="w-full !mt-6"
          size="md"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending code...
            </>
          ) : (
            <>
              Continue with Email
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <div className="mt-6 text-center text-xs text-white/50">
        Already have an account?{' '}
        <button
          type="button"
          onClick={() => setAuthModalMode('login')}
          className="font-semibold text-brand-pink hover:underline"
        >
          Log In
        </button>
      </div>
    </div>
  );
}