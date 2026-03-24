import axios from 'axios';

const API_URL = 'https://www.redgotrips.com/backend/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Package APIs
export const getPackages = () => api.get('/packages');
export const getPackage = (id) => api.get(`/packages/${id}`);
export const getTrendingPackages = () => api.get('/packages/trending');
export const getPackagesByType = (type) => api.get(`/packages/type/${type}`);

// Booking APIs
export const createBooking = (bookingData) => api.post('/bookings', bookingData);
export const trackBooking = (bookingId) => api.get(`/bookings/track/${bookingId}`);
export const getCustomerBookings = (email) => api.get(`/bookings/customer/${email}`);
export const cancelBooking = (id, email) => api.post(`/bookings/${id}/cancel`, { email });

export default api;