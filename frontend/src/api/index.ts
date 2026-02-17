import api from './axios';

// Auth
export const register = (data: any) => api.post('/auth/register', data);
export const login = (data: any) => api.post('/auth/login', data);

// Categories
export const getCategories = () => api.get('/categories');
export const addCategory = (data: { name: string, type: string }) => api.post('/categories', data);
export const deleteCategory = (id: number) => api.delete(`/categories/${id}`);

// Transactions
export const getTransactions = (date: string) => api.get(`/transactions?date=${date}`);
export const addTransaction = (data: any) => api.post('/transactions', data);
export const getDashboardStats = () => api.get('/dashboard');
export const getMonthlyReport = (month: number, year: number, format = 'json') =>
    api.get(`/report?month=${month}&year=${year}&format=${format}`, {
        responseType: format === 'pdf' ? 'blob' : 'json'
    });
