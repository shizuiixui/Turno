import { useEffect } from "react";
import { X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';
import { VerifyOtpForm } from './VerifyOtp';

export function AuthModal() {
    const { isAuthModalOpen, closeAuthModal, authModalMode } = useAuth();

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isAuthModalOpen) closeAuthModal();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isAuthModalOpen, closeAuthModal]);

    if (!isAuthModalOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */ }
            <div 
            className="fixed inset-0 bg-navy-900/80 backdrop-blur-md"
            onClick={closeAuthModal}
            aria-hidden='true'
            />

            {/* Modal Dialog */}
            <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-navy-800 p-7 shadow-2xl shadow-black/60">
            <button
            type="button"
            onClick={closeAuthModal}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-white/50 hover:bg-white/5 hover:text-white transition-colors"
            aria-label="Close modal"
            >
                <X className="h-5 w-5" />
            </button>

            {authModalMode === 'login' && <LoginForm />}
            {authModalMode === 'register' && <RegisterForm />}
            {authModalMode === 'verify-otp' && <VerifyOtpForm />}
            </div>
        </div>
    )
} 