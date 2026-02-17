const cron = require('node-cron');
const userModel = require('../models/userModel');
const transactionModel = require('../models/transactionModel');
const { sendEmail } = require('./sendEmail');

const startCronJobs = () => {
    // Run every day at 00:00 (midnight)
    cron.schedule('0 0 * * *', async () => {
        console.log('Running daily summary email job...');
        try {
            const users = await userModel.getAllUsers();
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const dateStr = yesterday.toISOString().split('T')[0];

            for (const user of users) {
                const summary = await transactionModel.calculateDailyBalance(user.id, dateStr);

                // Only send if there was activity
                if (summary.totalIncome > 0 || summary.totalExpense > 0) {
                    const html = `
                        <h1>Daily Summary for ${dateStr}</h1>
                        <p>Hello ${user.name}, here is your summary for yesterday:</p>
                        <ul>
                            <li><strong>Opening Balance:</strong> ${summary.openingBalance.toFixed(2)}</li>
                            <li><strong>Total Income:</strong> ${summary.totalIncome.toFixed(2)}</li>
                            <li><strong>Total Expense:</strong> ${summary.totalExpense.toFixed(2)}</li>
                            <li><strong>Closing Balance:</strong> ${summary.closingBalance.toFixed(2)}</li>
                        </ul>
                    `;
                    await sendEmail(user.email, `Daily Summary - ${dateStr}`, `Summary for ${dateStr}`, html);
                }
            }
        } catch (error) {
            console.error('Cron job error:', error);
        }
    });
};

module.exports = startCronJobs;
