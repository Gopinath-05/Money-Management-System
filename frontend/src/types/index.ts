export interface User {
    id: number;
    name: string;
    email: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface Category {
    id: number;
    name: string;
    type: 'income' | 'expense';
}

export interface Transaction {
    id: number;
    category_id: number;
    amount: number;
    type: 'income' | 'expense';
    date: string;
    description?: string;
    category_name?: string;
}

export interface DailySummary {
    date: string;
    openingBalance: number;
    totalIncome: number;
    totalExpense: number;
    closingBalance: number;
}
