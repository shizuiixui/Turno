import { resetPassword } from "../../../server/controllers/authController";

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(endpoint, options = {}) {
    const token = localStorage.getItem('turno_token');

    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const error = new Error(data.message || 'Something went wrong');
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

    updateProfile: (payload) =>
        request('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(payload),
        }),

    changePassword: (payload) =>
        request('/auth/password', {
            method: 'PUT',
            body: JSON.stringify(payload),
        }),

    forgotPassword: (payload) =>
        request('/auth/forgot-password', {
            method: "POST",
            body: JSON.stringify(payload),
        }),

    resetPassword: (payload) =>
        request('auth/reset-password', {
            method: "POST",
            body: JSON.stringify(payload),
        }),
};

export const apartmentAPI = {
    create: (payload) =>
        request('/apartments', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),

    join: (payload) =>
        request('/apartments/join', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),

    getById: (id) => request(`/apartments/${id}`),

    removeMember: (apartmentId, memberId) =>
        request(`/apartments/${apartmentId}/members/${memberId}`, {
            method: 'DELETE',
        }),

    leave: (apartmentId) =>
        request(`/apartments/${apartmentId}/leave`, {
            method: 'POST',
        }),
};

export const choreAPI = {
    getAll: (apartmentId) => request(`/chores?apartmentId=${apartmentId}`),

    create: (payload) =>
        request('/chores', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),

    update: (id, payload) =>
        request(`/chores/${id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
        }),

    complete: (id, payload = {}) =>
        request(`/chores/${id}/complete`, {
            method: 'POST',
            body: JSON.stringify(payload),
        }),

    remove: (id) =>
        request(`/chores/${id}`, {
            method: 'DELETE',
        }),
};

export const supplyAPI = {
    getAll: (apartmentId) => request(`/supplies?apartmentId=${apartmentId}`),

    create: (payload) =>
        request('/supplies', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),

    update: (id, payload) =>
        request(`/supplies/${id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
        }),

    restock: (id, payload = {}) =>
        request(`/supplies/${id}/restock`, {
            method: 'PATCH',
            body: JSON.stringify(payload),
        }),

    remove: (id) =>
        request(`/supplies/${id}`, {
            method: 'DELETE',
        }),
};

export const noteAPI = {
    getAll: (apartmentId) => request(`/notes?apartmentId=${apartmentId}`),

    create: (payload) =>
        request(`/notes`, {
            method: 'POST',
            body: JSON.stringify(payload),
        }),

    update: (id, payload) =>
        request(`/notes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
        }),

    remove: (id) =>
        request(`/notes/${id}`, {
            method: 'DELETE',
        }),
};