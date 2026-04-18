import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
});

export const scanUrl = (url, follow_redirects = True) =>
    api.post('/scan/url', { url, follow_redirects });

export const scanEmail = (subject, body, sender) =>
    api.post('/scan/email', { subject, body, sender });

export const scanSms = (message, sender_number) =>
    api.post('/scan/sms', { message, sender_number });

export const submitFeedback = (scan_id, correct_verdict, user_comments) =>
    api.post('/feedback', { scan_id, correct_verdict, user_comments });

export default api;
