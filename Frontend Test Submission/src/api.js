import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
});

export const createShortUrl = (data) => api.post('/shorturls', data);
export const getUrlStats = (shortcode) => api.get(`/shorturls/${shortcode}`);