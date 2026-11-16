const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(endpoint, options = {}) {
    const token = localStorage.getItem('turno_token');

    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const response = await fetch (`${API_BASE}${endpoint}`, {
        ...options,
        headers
    });

    if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    error.status = response.status;
    error.data = data;
    throw error;
    }

    return data;
}

export const authAPI = {
    register: (payload) =>
        request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    
    verifyOTP: (payload) =>
        request('/auth/verify-otp', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    
    resendOTP: (payload) =>
        request('/auth/resend-otp', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    
    login: (payload) =>
        request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
}