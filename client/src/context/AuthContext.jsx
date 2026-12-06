import { createContext, startTransition, useContext, useState } from "react";
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('turno_user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    const [token, setToken] = useState(() => localStorage.getItem('turno_token') || null);
    const [isLoading, setIsLoading] = useState(false);

    // Modal controls
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [authModalMode, setAuthModalModeState] = useState('login');
    const [authEmail, setAuthEmail] = useState('');

    const setAuthModalMode = (mode) => {
        startTransition(() => setAuthModalModeState(mode));
    };

    const openAuthModal = (mode = 'login', email = '') => {
        setAuthModalModeState(mode);
        if (email) setAuthEmail(email);
        setIsAuthModalOpen(true);
    };

    const closeAuthModal = () => {
        setIsAuthModalOpen(false);
    };

    const saveAuthSession = (authToken, authUser) => {
        setToken(authToken);
        setUser(authUser);
        localStorage.setItem('turno_token', authToken);
        localStorage.setItem('turno_user', JSON.stringify(authUser));
    };

    const login = async (email, password) => {
        setIsLoading(true);
        try {
            const res = await authAPI.login({ email, password });
            saveAuthSession(res.token, res.user);
            closeAuthModal();
            return res;
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (name, email, password) => {
        setIsLoading(true);
        try {
            const res = await authAPI.register({ name, email, password });
            setAuthEmail(email);
            setAuthModalMode('verify-otp');
            return res;
        } finally {
            setIsLoading(false);
        }
    };

    const verifyOTP = async (email, otp) => {
        setIsLoading(true);
        try {
            const res = await authAPI.verifyOTP({ email, otp });
            saveAuthSession(res.token, res.user);
            closeAuthModal();
            return res;
        } finally {
            setIsLoading(false);
        }
    };

    const resendOTP = async (email) => {
        return await authAPI.resendOTP({ email });
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('turno_token');
        localStorage.removeItem('turno_user');
    };

    const updateUser = (updateFields) => {
        setUser((prev) => {
            const next = { ...prev, ...updateFields };
            localStorage.setItem('turno_user', JSON.stringify(next));
            return next;
        });
    };

    const value = {
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        isAuthModalOpen,
        authModalMode,
        authEmail,
        openAuthModal,
        closeAuthModal,
        setAuthModalMode,
        setAuthEmail,
        login,
        register,
        verifyOTP,
        resendOTP,
        logout,
        updateUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}