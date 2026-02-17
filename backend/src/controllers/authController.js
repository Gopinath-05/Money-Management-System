const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');

const categoryModel = require('../models/categoryModel');

exports.register = async (req, res) => {
    try {
        const { name, email, mobile, password } = req.body;
        if (!name || !email || !mobile || !password) {
            return res.status(400).json({ error: 'All fields are required.' });
        }

        // Check duplicate
        const existing = await userModel.findUserByEmail(email);
        if (existing) {
            return res.status(400).json({ error: 'Email already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const userId = await userModel.createUser(name, email, mobile, hashedPassword);

        // Create default categories
        const defaultCategories = [
            { name: 'Salary', type: 'income' },
            { name: 'Business', type: 'income' },
            { name: 'Investments', type: 'income' },
            { name: 'Food', type: 'expense' },
            { name: 'Rent', type: 'expense' },
            { name: 'Transport', type: 'expense' },
            { name: 'Entertainment', type: 'expense' },
            { name: 'Utilities', type: 'expense' },
            { name: 'Health', type: 'expense' }
        ];

        for (const cat of defaultCategories) {
            await categoryModel.createCategory(userId, cat.name, cat.type);
        }

        const token = jwt.sign({ id: userId, email }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.status(201).json({ token, user: { id: userId, name, email } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await userModel.findUserByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
