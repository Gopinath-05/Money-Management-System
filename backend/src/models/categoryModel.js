const db = require('../config/db');

exports.getCategories = async (userId) => {
    const [rows] = await db.query('SELECT * FROM categories WHERE user_id = ? ORDER BY name ASC', [userId]);
    return rows;
};

exports.createCategory = async (userId, name, type) => {
    // Check duplicate
    try {
        const [result] = await db.query(
            'INSERT INTO categories (user_id, name, type) VALUES (?, ?, ?)',
            [userId, name, type]
        );
        return result.insertId;
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            throw new Error('Category already exists for this user.');
        }
        throw error;
    }
};

exports.deleteCategory = async (categoryId, userId) => {
    await db.query('DELETE FROM categories WHERE id = ? AND user_id = ?', [categoryId, userId]);
};
