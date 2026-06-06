const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/exams - Fetch Catalog (excluding file paths)
router.get('/', async (req, res) => {
    try {
        const result = await db.query('SELECT id, title, course_code, price FROM exams');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error fetching exams' });
    }
});

// GET /api/exams/download/:orderId - Secure File Delivery
router.get('/download/:orderId', async (req, res) => {
    const { orderId } = req.params;
    
    try {
        // Verify order is COMPLETED
        const orderResult = await db.query(
            'SELECT * FROM orders WHERE out_trade_no = ? AND status = ?', 
            [orderId, 'COMPLETED']
        );

        if (orderResult.rows.length === 0) {
            return res.status(403).json({ error: 'Unauthorized or payment not completed.' });
        }

        const order = orderResult.rows[0];

        // Get the file path
        const examResult = await db.query('SELECT file_path FROM exams WHERE id = ?', [order.exam_id]);
        
        if (examResult.rows.length === 0) {
            return res.status(404).json({ error: 'Exam file not found.' });
        }

        const filePath = examResult.rows[0].file_path;
        
        // Return simulated success
        res.json({ 
            success: true, 
            message: 'File authorized for download.',
            simulated_download_path: filePath
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error processing download' });
    }
});

module.exports = router;
