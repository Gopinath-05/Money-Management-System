const db = require('../config/db');

exports.addTransaction = async (userId, data) => {
    // Validate amount
    if (data.amount <= 0) {
        throw new Error('Amount must be positive.');
    }
    const [result] = await db.query(
        'INSERT INTO transactions (user_id, category_id, amount, type, date, description) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, data.category_id, data.amount, data.type, data.date, data.description || '']
    );
    return result.insertId;
};

exports.getTransactionsByDate = async (userId, date) => {
    const [rows] = await db.query(
        `SELECT t.*, c.name as category_name 
         FROM transactions t 
         JOIN categories c ON t.category_id = c.id 
         WHERE t.user_id = ? AND t.date = ? 
         ORDER BY t.created_at DESC`,
        [userId, date]
    );
    return rows;
};

exports.getRecent5Transactions = async (userId) => {
    const [rows] = await db.query(
        `SELECT t.*, c.name as category_name 
         FROM transactions t 
         JOIN categories c ON t.category_id = c.id 
         WHERE t.user_id = ? 
         ORDER BY t.date DESC, t.created_at DESC 
         LIMIT 5`,
        [userId]
    );
    return rows;
};

exports.calculateDailyBalance = async (userId, dateStr) => {
    // Opening balance: sum of all transactions strictly before this date
    const [openingRes] = await db.query(
        `SELECT SUM(CASE WHEN type='income' THEN amount ELSE -amount END) as balance 
         FROM transactions 
         WHERE user_id = ? AND date < ?`,
        [userId, dateStr]
    );
    const openingBalance = parseFloat(openingRes[0].balance || 0);

    // Current day totals
    const [dayRes] = await db.query(
        `SELECT 
            SUM(CASE WHEN type='income' THEN amount ELSE 0 END) as total_income,
            SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) as total_expense
         FROM transactions
         WHERE user_id = ? AND date = ?`,
        [userId, dateStr]
    );

    const totalIncome = parseFloat(dayRes[0].total_income || 0);
    const totalExpense = parseFloat(dayRes[0].total_expense || 0);
    const closingBalance = openingBalance + totalIncome - totalExpense;

    return {
        date: dateStr,
        openingBalance,
        totalIncome,
        totalExpense,
        closingBalance
    };
};

exports.getMonthlyStats = async (userId, month, year) => {
    // Start of month
    const startDate = `${year}-${month}-01`;
    // End of month logic
    // Or just group by category

    const [catIncome] = await db.query(
        `SELECT c.name, SUM(t.amount) as total 
         FROM transactions t 
         JOIN categories c ON t.category_id = c.id 
         WHERE t.user_id = ? AND MONTH(t.date) = ? AND YEAR(t.date) = ? AND t.type = 'income'
         GROUP BY c.name`,
        [userId, month, year]
    );

    const [catExpense] = await db.query(
        `SELECT c.name, SUM(t.amount) as total 
         FROM transactions t 
         JOIN categories c ON t.category_id = c.id 
         WHERE t.user_id = ? AND MONTH(t.date) = ? AND YEAR(t.date) = ? AND t.type = 'expense'
         GROUP BY c.name`,
        [userId, month, year]
    );

    return { incomeBreakdown: catIncome, expenseBreakdown: catExpense };
};

exports.getMonthlyReportData = async (userId, month, year) => {
    const startDate = `${year}-${month.toString().padStart(2, '0')}-01`;
    // Get last day of month
    const lastDay = new Date(year, month, 0).getDate();
    const endDate = `${year}-${month.toString().padStart(2, '0')}-${lastDay}`;

    // Opening Balance for Start of Month = Balance BEFORE 1st
    const [openingRes] = await db.query(
        `SELECT SUM(CASE WHEN type='income' THEN amount ELSE -amount END) as balance 
         FROM transactions 
         WHERE user_id = ? AND date < ?`,
        [userId, startDate]
    );
    const openingBalance = parseFloat(openingRes[0].balance || 0);

    // Totals for the month
    const [monthTotals] = await db.query(
        `SELECT 
            SUM(CASE WHEN type='income' THEN amount ELSE 0 END) as income,
            SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) as expense
         FROM transactions 
         WHERE user_id = ? AND MONTH(date) = ? AND YEAR(date) = ?`,
        [userId, month, year]
    );
    const totalIncome = parseFloat(monthTotals[0].income || 0);
    const totalExpense = parseFloat(monthTotals[0].expense || 0);

    const closingBalance = openingBalance + totalIncome - totalExpense;

    // Breakdown
    const breakdown = await exports.getMonthlyStats(userId, month, year);

    return {
        month, year,
        openingBalance,
        closingBalance,
        totalIncome,
        totalExpense,
        breakdown
    };
};

