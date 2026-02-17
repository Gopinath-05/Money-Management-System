import { useState } from 'react';
import { getMonthlyReport } from '../api';
import { useForm } from 'react-hook-form';
import { Download, Loader2, FileCheck } from 'lucide-react';
import { CategoryPieChart } from '../components/Charts';

export default function Reports() {
    const { register, watch } = useForm({
        defaultValues: {
            month: new Date().getMonth() + 1,
            year: new Date().getFullYear()
        }
    });

    const [reportData, setReportData] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    // Watch fields for automatic updating or just rely on manual button? Let's use manual for clarity.
    const month = watch('month');
    const year = watch('year');

    const fetchReport = async () => {
        setLoading(true);
        try {
            const { data } = await getMonthlyReport(month, year, 'json');
            setReportData(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const downloadPDF = async () => {
        try {
            const response = await getMonthlyReport(month, year, 'pdf');
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Monthly_Report_${month}_${year}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Download failed", error);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Monthly Reports</h1>

            {/* Controls */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md flex flex-wrap gap-4 items-center">
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-500 mb-1">Month</label>
                    <select {...register("month", { valueAsNumber: true })} className="p-2 border rounded-lg w-32 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                        {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                            <option key={m} value={m}>{new Date(0, m - 1).toLocaleString('default', { month: 'long' })}</option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-col">
                    <label className="text-sm font-medium text-gray-500 mb-1">Year</label>
                    <input
                        type="number"
                        {...register("year", { valueAsNumber: true })}
                        className="p-2 border rounded-lg w-24 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                </div>
                <button
                    onClick={fetchReport}
                    className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors flex items-center"
                >
                    {loading ? <Loader2 className="animate-spin mr-2" size={18} /> : <FileCheck className="mr-2" size={18} />}
                    Generate Report
                </button>
            </div>

            {/* Report view */}
            {reportData && (
                <div className="animate-fade-in space-y-6">
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4">
                            <button
                                onClick={downloadPDF}
                                className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg flex items-center shadow-lg transform hover:scale-105 transition-transform"
                            >
                                <Download size={18} className="mr-2" />
                                Download PDF
                            </button>
                        </div>

                        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-white border-b pb-4">
                            Report: {new Date(reportData.year, reportData.month - 1).toLocaleString('default', { month: 'long' })} {reportData.year}
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-center mb-8">
                            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                <p className="text-sm text-gray-500">Opening Balance</p>
                                <p className="text-xl font-bold text-gray-700 dark:text-gray-200">${reportData.openingBalance.toFixed(2)}</p>
                            </div>
                            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                <p className="text-sm text-green-600">Total Income</p>
                                <p className="text-xl font-bold text-green-700 dark:text-green-400">+${reportData.totalIncome.toFixed(2)}</p>
                            </div>
                            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                                <p className="text-sm text-red-600">Total Expense</p>
                                <p className="text-xl font-bold text-red-700 dark:text-red-400">-${reportData.totalExpense.toFixed(2)}</p>
                            </div>
                            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                <p className="text-sm text-blue-600">Closing Balance</p>
                                <p className="text-xl font-bold text-blue-700 dark:text-blue-400">${reportData.closingBalance.toFixed(2)}</p>
                            </div>
                        </div>

                        {/* Breakdown Charts */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
                            <div>
                                <h3 className="text-lg font-semibold text-center mb-4">Income Breakdown</h3>
                                <CategoryPieChart data={reportData.breakdown.incomeBreakdown.map((i: any) => ({ name: i.name, value: parseFloat(i.total) }))} />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-center mb-4">Expense Breakdown</h3>
                                <CategoryPieChart data={reportData.breakdown.expenseBreakdown.map((i: any) => ({ name: i.name, value: parseFloat(i.total) }))} />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
