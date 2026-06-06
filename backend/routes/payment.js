const express = require('express');
const router = express.Router();
const db = require('../db');
const { v4: uuidv4 } = require('uuid');
const Telebirr = require('telebirr-nodejs');
const crypto = require('crypto');

let telebirr;
try {
    telebirr = new Telebirr({
        appId: process.env.TELEBIRR_APP_ID,
        appKey: process.env.TELEBIRR_APP_KEY,
        shortCode: process.env.TELEBIRR_SHORT_CODE,
        publicKey: process.env.TELEBIRR_PUBLIC_KEY,
        privateKey: process.env.TELEBIRR_PRIVATE_KEY
    });
} catch (e) {
    console.warn("Telebirr config incomplete. Using mock payment flow.");
}

// POST /api/payment/initiate - Start Checkout
router.post('/initiate', async (req, res) => {
    const { examId, phoneNumber } = req.body;

    try {
        const examResult = await db.query('SELECT * FROM exams WHERE id = ?', [examId]);
        if (examResult.rows.length === 0) {
            return res.status(404).json({ error: 'Exam not found' });
        }
        const exam = examResult.rows[0];

        let userResult = await db.query('SELECT id FROM users WHERE phone_number = ?', [phoneNumber]);
        let userId;
        
        if (userResult.rows.length === 0) {
            userId = crypto.randomUUID();
            await db.query(
                'INSERT INTO users (id, phone_number) VALUES (?, ?)', 
                [userId, phoneNumber]
            );
        } else {
            userId = userResult.rows[0].id;
        }

        const outTradeNo = `ORDER_${Date.now()}_${uuidv4().substring(0,6)}`;
        const orderId = crypto.randomUUID();
        
        await db.query(
            'INSERT INTO orders (id, out_trade_no, user_id, exam_id, amount, status) VALUES (?, ?, ?, ?, ?, ?)',
            [orderId, outTradeNo, userId, examId, exam.price, 'PENDING']
        );

        if (telebirr && process.env.TELEBIRR_APP_ID !== 'your_telebirr_app_id') {
            const payload = {
                nonce: uuidv4().replace(/-/g, ''),
                notifyUrl: process.env.TELEBIRR_NOTIFY_URL,
                outTradeNo: outTradeNo,
                returnUrl: `http://localhost:5174/payment/success?outTradeNo=${outTradeNo}`,
                subject: exam.title,
                timeoutExpress: '30m',
                totalAmount: exam.price.toString(),
                receiveName: 'BookStar Exams'
            };

            const response = await telebirr.createOrder(payload);
            res.json({ toPayUrl: response.toPayUrl, outTradeNo });
        } else {
            res.json({ 
                toPayUrl: `http://localhost:5174/payment/success?outTradeNo=${outTradeNo}`, 
                outTradeNo,
                mocked: true 
            });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Payment initiation failed' });
    }
});

// POST /api/payment/notify - Telebirr Webhook
router.post('/notify', async (req, res) => {
    try {
        const payload = req.body;
        
        if (!telebirr || process.env.TELEBIRR_APP_ID === 'your_telebirr_app_id') {
            const { outTradeNo } = payload;
            if (outTradeNo) {
                 await db.query('UPDATE orders SET status = ? WHERE out_trade_no = ?', ['COMPLETED', outTradeNo]);
            }
            return res.send('success');
        }

        const isValid = telebirr.verifySignature(payload);
        
        if (isValid) {
            const { outTradeNo, tradeStatus } = payload;
            
            if (tradeStatus === 2 || tradeStatus === '2') {
                await db.query('UPDATE orders SET status = ? WHERE out_trade_no = ?', ['COMPLETED', outTradeNo]);
            } else {
                await db.query('UPDATE orders SET status = ? WHERE out_trade_no = ?', ['FAILED', outTradeNo]);
            }
            
            res.send('success');
        } else {
            res.status(400).send('Invalid signature');
        }
    } catch (err) {
        console.error(err);
        res.status(500).send('Error processing notification');
    }
});

module.exports = router;
