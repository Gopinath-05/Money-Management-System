import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { getTransactions, addTransaction, getCategories } from '../api';
import type { Transaction, Category, DailySummary } from '../types';
import { format } from 'date-fns';
import { Plus, ChevronLeft, ChevronRight, Calculator } from 'lucide-react';

export default function Transactions() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [summary, setSummary] = useState<DailySummary | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const { register, handleSubmit, reset, formState: { errors } } = useForm();
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [trxRes, catRes] = await Promise.all([
                getTransactions(selectedDate),
                getCategories()
            ]);
            setTransactions(trxRes.data.transactions);
            setSummary(trxRes.data.summary);
            setCategories(catRes.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [selectedDate]);

    const onSubmit = async (data: any) => {
        try {
            await addTransaction({
                ...data,
                date: selectedDate, // Use currently selected date for entry simplicity
                amount: parseFloat(data.amount)
            });
            reset();
            fetchData();
        } catch (error) {
            console.error("Failed to add transaction", error);
        }
    };

    const handleDateChange = (days: number) => {
        const date = new Date(selectedDate);
        date.setDate(date.getDate() + days);
        setSelectedDate(date.toISOString().split('T')[0]);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Transactions</h1>

            {/* Date Navigation */}
            <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
                <button onClick={() => handleDateChange(-1)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
                    <ChevronLeft size={24} />
                </button>
                <div className="text-center">
                    <h2 className="text-xl font-semibold mb-1">
                        {format(new Date(selectedDate), 'EEEE, MMMM do, yyyy')}
                    </h2>
                    {summary && (
                        <div className="text-sm text-gray-500 space-x-4">
                            <span className="text-green-600">In: +{summary.totalIncome}</span>
                            <span className="text-red-600">Out: -{summary.totalExpense}</span>
                            <span className="font-bold text-blue-600">Balance: {summary.closingBalance}</span>
                        </div>
                    )}
                </div>
                <button onClick={() => handleDateChange(1)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
                    <ChevronRight size={24} />
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Transaction Form */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 h-fit">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <Plus size={20} className="mr-2" />
                        Add Transaction
                    </h3>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
                            <select {...register("type", { required: true })} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                                <option value="expense">Expense</option>
                                <option value="income">Income</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                            <select {...register("category_id", { required: true })} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                                <option value="" className="text-gray-500">Select Category</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name} ({cat.type})</option>
                                ))}
                            </select>
                            {errors.category_id && <span className="text-red-500 text-xs">Category required</span>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount</label>
                            <input
                                type="number"
                                step="0.01"
                                {...register("amount", { required: true, min: 0.01 })}
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                placeholder="0.00"
                            />
                            {errors.amount && <span className="text-red-500 text-xs">Valid amount required</span>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                            <input
                                type="text"
                                {...register("description")}
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                placeholder="Optional details..."
                            />
                        </div>

                        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                            Add Transaction
                        </button>
                    </form>
                </div>

                {/* Transaction List */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-semibold mb-4">Transactions for {selectedDate}</h3>

                    {loading ? (
                        <p className="text-center text-gray-500">Loading...</p>
                    ) : transactions.length === 0 ? (
                        <div className="text-center py-10 text-gray-400">
                            <Calculator size={48} className="mx-auto mb-2 opacity-50" />
                            <p>No transactions found for this date.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 text-sm">
                                        <th className="py-2">Category</th>
                                        <th className="py-2">Description</th>
                                        <th className="py-2 text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {transactions.map((t) => (
                                        <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                                            <td className="py-3">
                                                <span className={`inline-block w-2 h-2 rounded-full mr-2 ${t.type === 'income' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                                {t.category_name}
                                            </td>
                                            <td className="py-3 text-gray-600 dark:text-gray-300 text-sm">{t.description || '-'}</td>
                                            <td className={`py-3 text-right font-semibold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                                {t.type === 'income' ? '+' : '-'}${parseFloat(t.amount.toString()).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
