import { useEffect, useState, ViewTransition } from "react";
import { X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';
import { VerifyOtpForm } from './VerifyOtp';
import { ForgotPasswordForm } from "./ForgotPasswordForm";

export function AuthModal() {
    const { isAuthModalOpen, closeAuthModal, authModalMode } = useAuth();
    const [shake, setShake] = useState(false);

    // Close strictly on Escape key
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isAuthModalOpen) closeAuthModal();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isAuthModalOpen, closeAuthModal]);

    if (!isAuthModalOpen) return null;

    // Gentle tactile bounce if user clicks outside
    const handleBackdropClick = () => {
        setShake(true);
        setTimeout(() => setShake(false), 300);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop: Clicking outside triggers shake instead of closing */}
            <div 
                className="fixed inset-0 bg-navy-900/80 backdrop-blur-md"
                onClick={handleBackdropClick}
                aria-hidden='true'
            />

            {/* Modal Dialog */}
            <div 
                className={`relative w-full max-w-md rounded-2xl border border-white/10 bg-navy-800 p-7 shadow-2xl shadow-black/60 transition-transform duration-150 ${
                    shake ? 'scale-[1.02]' : 'scale-100'
                }`}
            >
                {/* Dedicated Close Button */}
                <button
                    type="button"
                    onClick={closeAuthModal}
                    className="absolute right-4 top-4 rounded-lg p-1.5 text-white/50 hover:bg-white/5 hover:text-white transition-colors"
                    aria-label="Close modal"
                >
                    <X className="h-5 w-5" />
                </button>

                <ViewTransition key={authModalMode} enter="fade-in" exit="fade-out" default="none">
                    {authModalMode === 'login' && <LoginForm />}
                    {authModalMode === 'register' && <RegisterForm />}
                    {authModalMode === 'verify-otp' && <VerifyOtpForm />}
                    {authModalMode === 'forgot-password' && <ForgotPasswordForm />}
                </ViewTransition>
            </div>
        </div>
    );
}