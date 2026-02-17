import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { getCategories, addCategory, deleteCategory } from '../api';
import type { Category } from '../types';
import { Trash2, Plus } from 'lucide-react';

export default function Categories() {
    const [categories, setCategories] = useState<Category[]>([]);
    const { register, handleSubmit, reset } = useForm();
    const [loading, setLoading] = useState(true);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const { data } = await getCategories();
            setCategories(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const onSubmit = async (data: any) => {
        try {
            await addCategory(data);
            reset();
            fetchCategories();
        } catch (error) {
            console.error("Failed to add category", error);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            await deleteCategory(id);
            fetchCategories();
        } catch (error) {
            console.error("Failed to delete category", error);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Category Management</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Form */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 h-fit">
                    <h2 className="text-lg font-semibold mb-4 flex items-center">
                        <Plus size={20} className="mr-2" />
                        Create New Category
                    </h2>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                            <input
                                {...register("name", { required: true })}
                                placeholder="e.g. Salary, Groceries"
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
                            <select {...register("type")} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                                <option value="income">Income</option>
                                <option value="expense">Expense</option>
                            </select>
                        </div>
                        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                            Add Category
                        </button>
                    </form>
                </div>

                {/* List */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
                    <h2 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">Existing Categories</h2>
                    {loading ? <p>Loading...</p> : (
                        <ul className="space-y-2 max-h-[500px] overflow-y-auto">
                            {categories.map((cat) => (
                                <li key={cat.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                                    <div className="flex items-center">
                                        <span className={`w-3 h-3 rounded-full mr-3 ${cat.type === 'income' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                        <span className="font-medium text-gray-800 dark:text-gray-200">{cat.name}</span>
                                        <span className="text-xs text-gray-500 ml-2 uppercase tracking-wide">({cat.type})</span>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(cat.id)}
                                        className="text-red-400 hover:text-red-600 p-1 rounded-full hover:bg-red-50 transition-colors"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </li>
                            ))}
                            {categories.length === 0 && <p className="text-gray-500 text-center py-4">No categories found.</p>}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}
