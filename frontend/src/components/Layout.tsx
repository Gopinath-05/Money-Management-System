import { Link, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Home, List, PieChart, BarChart2 } from 'lucide-react';

export default function Layout() {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100 font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-white dark:bg-gray-800 shadow-xl hidden md:flex flex-col">
                <div className="p-6">
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-600">
                        MoneyManager
                    </h1>
                </div>
                <nav className="flex-1 px-4 space-y-2">
                    <NavLink to="/dashboard" icon={<Home size={20} />} label="Dashboard" />
                    <NavLink to="/transactions" icon={<List size={20} />} label="Transactions" />
                    <NavLink to="/categories" icon={<PieChart size={20} />} label="Categories" />
                    <NavLink to="/reports" icon={<BarChart2 size={20} />} label="Reports" />
                </nav>
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center mb-4">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg shadow-sm">
                            {user?.name.charAt(0)}
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{user?.name}</p>
                            <p className="text-xs text-gray-500 truncate w-32">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors font-medium border border-transparent hover:border-red-100"
                    >
                        <LogOut size={18} className="mr-2" />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Mobile Header & Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="md:hidden bg-white dark:bg-gray-800 shadow-sm p-4 flex justify-between items-center">
                    <h1 className="text-xl font-bold text-blue-600">MoneyManager</h1>
                    <button onClick={handleLogout} className="text-gray-500">
                        <LogOut size={24} />
                    </button>
                </header>

                <main className="flex-1 overflow-auto p-4 md:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

function NavLink({ to, icon, label }: { to: string, icon: React.ReactNode, label: string }) {
    return (
        <Link
            to={to}
            className="flex items-center px-4 py-3 text-gray-600 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg transition-all duration-200"
        >
            {icon}
            <span className="ml-3 font-medium">{label}</span>
        </Link>
    );
}
