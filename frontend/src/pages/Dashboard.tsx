import { useEffect, useState } from 'react';
import { getDashboardStats } from '../api';
import { useAuth } from '../context/AuthContext';
import { CategoryPieChart } from '../components/Charts';
import { Loader2, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await getDashboardStats();
                setStats(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return (
        <div className="flex justify-center items-center h-full">
            <Loader2 className="animate-spin text-blue-500" size={48} />
        </div>
    );

    if (!stats) return <p className="text-center text-red-500">Failed to load dashboard data.</p>;

    const incomeData = stats.breakdown.incomeBreakdown.map((item: any) => ({ name: item.name, value: parseFloat(item.total) }));
    const expenseData = stats.breakdown.expenseBreakdown.map((item: any) => ({ name: item.name, value: parseFloat(item.total) }));

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                    Hello, <span className="text-blue-600">{user?.name}</span>!
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
            </div>

            {/* Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <MetricCard
                    title="Current Balance"
                    value={`$${stats.closingBalance.toFixed(2)}`}
                    icon={<DollarSign className="text-blue-500" size={24} />}
                    trend={stats.closingBalance >= 0 ? 'good' : 'bad'}
                />
                <MetricCard
                    title="Total Income"
                    value={`$${stats.totalIncome.toFixed(2)}`}
                    icon={<TrendingUp className="text-green-500" size={24} />}
                    trend="good"
                />
                <MetricCard
                    title="Total Expense"
                    value={`$${stats.totalExpense.toFixed(2)}`}
                    icon={<TrendingDown className="text-red-500" size={24} />}
                    trend="bad"
                />
                <MetricCard
                    title="Opening Balance"
                    value={`$${stats.openingBalance.toFixed(2)}`}
                    icon={<DollarSign className="text-gray-400" size={24} />}
                    trend="neutral"
                />
            </div>

            {/* Charts and Recent Transactions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">Income by Category</h3>
                    <div className="h-64">
                        <CategoryPieChart data={incomeData} />
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">Expense by Category</h3>
                    <div className="h-64">
                        <CategoryPieChart data={expenseData} />
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">Recent Transactions</h3>
                    <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                        {stats.recentTransactions && stats.recentTransactions.length > 0 ? (
                            stats.recentTransactions.map((t: any) => (
                                <div key={t.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                    <div>
                                        <p className="font-medium text-gray-800 dark:text-white">{t.category_name}</p>
                                        <p className="text-xs text-gray-500">{new Date(t.date).toLocaleDateString()}</p>
                                    </div>
                                    <span className={`font-bold ${t.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                                        {t.type === 'income' ? '+' : '-'}${parseFloat(t.amount).toFixed(2)}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-center py-4">No recent activity.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function MetricCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: 'good' | 'bad' | 'neutral' }) {
    const getGradient = () => {
        switch (trend) {
            case 'good': return 'bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 border-green-200 dark:border-green-800';
            case 'bad': return 'bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/30 dark:to-red-800/30 border-red-200 dark:border-red-800';
            default: return 'bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 border-blue-200 dark:border-blue-800';
        }
    };

    return (
        <div className={`${getGradient()} p-6 rounded-xl shadow-md border hover:shadow-lg transition-all transform hover:-translate-y-1`}>
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-gray-600 dark:text-gray-300 text-sm font-semibold uppercase tracking-wider">{title}</p>
                    <h2 className="text-3xl font-extrabold text-gray-800 dark:text-white mt-2">{value}</h2>
                </div>
                <div className="p-3 bg-white dark:bg-gray-800 rounded-full shadow-sm">
                    {icon}
                </div>
            </div>
        </div>
    );
}
