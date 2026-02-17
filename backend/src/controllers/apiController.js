const categoryModel = require('../models/categoryModel');
const transactionModel = require('../models/transactionModel');
const PDFDocument = require('pdfkit');

// Categories
exports.listCategories = async (req, res) => {
    try {
        const cats = await categoryModel.getCategories(req.user.id);
        res.json(cats);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.addCategory = async (req, res) => {
    try {
        const { name, type } = req.body;
        if (!name || (type !== 'income' && type !== 'expense')) return res.status(400).json({ error: 'Invalid data' });
        const id = await categoryModel.createCategory(req.user.id, name, type);
        res.status(201).json({ id, name, type });
    } catch (err) { res.status(400).json({ error: err.message }); }
};

exports.deleteCategory = async (req, res) => {
    try {
        await categoryModel.deleteCategory(req.params.id, req.user.id);
        res.json({ message: 'Deleted' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// Transactions
exports.addTransaction = async (req, res) => {
    try {
        const { category_id, amount, type, date, description } = req.body;
        if (!category_id || !amount || !date || !type) return res.status(400).json({ error: 'Missing fields' });
        const id = await transactionModel.addTransaction(req.user.id, { category_id, amount, type, date, description });
        res.status(201).json({ id });
    } catch (err) { res.status(400).json({ error: err.message }); }
};

exports.getTransactions = async (req, res) => {
    try {
        const { date } = req.query;
        if (!date) return res.status(400).json({ error: 'Date required' });
        const list = await transactionModel.getTransactionsByDate(req.user.id, date);
        const summary = await transactionModel.calculateDailyBalance(req.user.id, date);
        res.json({ transactions: list, summary });
    } catch (er) { res.status(500).json({ error: er.message }); }
};

// Dashboard Stats (Totals for current month)
// Dashboard Stats (Totals for current month)
exports.getDashboardStats = async (req, res) => {
    try {
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();
        const data = await transactionModel.getMonthlyReportData(req.user.id, month, year);
        const recent = await transactionModel.getRecent5Transactions(req.user.id);
        res.json({ ...data, recentTransactions: recent });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// Monthly Report
exports.getMonthlyReport = async (req, res) => {
    try {
        const { month, year } = req.query;
        if (!month || !year) return res.status(400).json({ error: 'Month/Year required' });
        const data = await transactionModel.getMonthlyReportData(req.user.id, parseInt(month), parseInt(year));

        if (req.query.format === 'pdf') {
            const doc = new PDFDocument();
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=report-${month}-${year}.pdf`);
            doc.pipe(res);

            doc.fontSize(20).text(`Monthly Report: ${month}/${year}`, { align: 'center' });
            doc.moveDown();
            doc.fontSize(12).text(`Opening Balance: ${data.openingBalance.toFixed(2)}`);
            doc.text(`Total Income: +${data.totalIncome.toFixed(2)}`);
            doc.text(`Total Expense: -${data.totalExpense.toFixed(2)}`);
            doc.text(`Closing Balance: ${data.closingBalance.toFixed(2)}`);
            doc.moveDown();

            doc.fontSize(14).text('Income Breakdown:');
            doc.fontSize(12);
            if (data.breakdown.incomeBreakdown.length === 0) doc.text('(None)');
            data.breakdown.incomeBreakdown.forEach(c => doc.text(`- ${c.name}: ${parseFloat(c.total).toFixed(2)}`));

            doc.moveDown();
            doc.fontSize(14).text('Expense Breakdown:');
            doc.fontSize(12);
            if (data.breakdown.expenseBreakdown.length === 0) doc.text('(None)');
            data.breakdown.expenseBreakdown.forEach(c => doc.text(`- ${c.name}: ${parseFloat(c.total).toFixed(2)}`));

            doc.end();
            return;
        }

        res.json(data);
    } catch (er) { res.status(500).json({ error: er.message }); }
};
