const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_bookstar_key_2024';

// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { phoneNumber, password, role } = req.body;
    if (!phoneNumber || !password) {
        return res.status(400).json({ error: 'Phone number and password required' });
    }

    try {
        const existing = await db.query('SELECT id FROM users WHERE phone_number = ?', [phoneNumber]);
        if (existing.rows && existing.rows.length > 0) {
            return res.status(400).json({ error: 'Phone number already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const userId = crypto.randomUUID();
        const userRole = role === 'Sharer' ? 'Sharer' : 'Taker';

        await db.query(
            'INSERT INTO users (id, phone_number, password, role) VALUES (?, ?, ?, ?)',
            [userId, phoneNumber, hashedPassword, userRole]
        );

        const token = jwt.sign({ userId, phoneNumber, role: userRole }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: userId, phoneNumber, role: userRole } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error during registration' });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { phoneNumber, password } = req.body;
    
    try {
        const result = await db.query('SELECT * FROM users WHERE phone_number = ?', [phoneNumber]);
        if (!result.rows || result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid phone number or password' });
        }

        const user = result.rows[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid phone number or password' });
        }

        const token = jwt.sign({ userId: user.id, phoneNumber: user.phone_number, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: user.id, phoneNumber: user.phone_number, role: user.role } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error during login' });
    }
});

module.exports = router;
