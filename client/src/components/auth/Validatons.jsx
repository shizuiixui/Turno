import { Check } from 'lucide-react';

// Name Validators
export function isNameValid(name = '') {
  const trimmed = name.trim();
  return trimmed.length >= 2 && trimmed.length <= 50 && /^[a-zA-Z\s'-]+$/.test(trimmed);
}

// Email Validators
export function isEmailValid(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// Helper functions
export function isPasswordValid(password = '') {
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  return hasMinLength && hasUppercase && hasNumber && hasSpecial;
}

// Confirm Password Validator
export function doPasswordsMatch(password = '', confirmPassword = '' ) {
  return confirmPassword.length > 0 && password === confirmPassword;
}

// UI Checklist Component
export function PasswordValidation({ password = '' }) {
  if (!password) return null;

  const rules = [
    { label: '8+ characters', valid: password.length >= 8 },
    { label: '1 capitalized letter', valid: /[A-Z]/.test(password) },
    { label: '1 number', valid: /[0-9]/.test(password) },
    { label: '1 special character', valid: /[^A-Za-z0-9]/.test(password) },
  ];

  return (
    <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-xl border border-white/5 bg-navy-900/40 p-3">
      {rules.map((rule) => (
        <div
          key={rule.label}
          className={`flex items-center gap-1.5 text-xs transition-colors ${
            rule.valid ? 'text-brand-green' : 'text-white/40'
          }`}
        >
          {rule.valid ? (
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          ) : (
            <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
          )}
          <span>{rule.label}</span>
        </div>
      ))}
    </div>
  );
}