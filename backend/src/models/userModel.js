const db = require('../config/db');

exports.findUserByEmail = async (email) => {
    const [d] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return d[0];
};

exports.createUser = async (name, email, mobile, password) => {
    const [result] = await db.query(
        'INSERT INTO users (name, email, mobile, password) VALUES (?, ?, ?, ?)',
        [name, email, mobile, password]
    );
    return result.insertId;
};

exports.findUserById = async (id) => {
    const [d] = await db.query('SELECT id, name, email, mobile FROM users WHERE id = ?', [id]);
    return d[0];
};

exports.getAllUsers = async () => {
    const [d] = await db.query('SELECT id, name, email FROM users');
    return d;
};

