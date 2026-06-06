const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const crypto = require('crypto');

const dbPath = path.resolve(__dirname, 'bookstar.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening SQLite database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initializeDB();
    }
});

function initializeDB() {
    db.serialize(() => {
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            phone_number TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'Taker',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS exams (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            course_code TEXT NOT NULL,
            price REAL NOT NULL,
            file_path TEXT NOT NULL
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            out_trade_no TEXT UNIQUE NOT NULL,
            user_id TEXT,
            exam_id TEXT,
            amount REAL NOT NULL,
            status TEXT DEFAULT 'PENDING',
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(exam_id) REFERENCES exams(id)
        )`);

        // Check if exams exist, if not insert mock data
        db.get(`SELECT count(*) as count FROM exams`, [], (err, row) => {
            if (!err && row && row.count === 0) {
                console.log('Inserting mock exams...');
                const stmt = db.prepare(`INSERT INTO exams (id, title, course_code, price, file_path) VALUES (?, ?, ?, ?, ?)`);
                stmt.run(crypto.randomUUID(), '2024 SE Final', 'CoSc3101', 50.00, '/mock/files/se_final.pdf');
                stmt.run(crypto.randomUUID(), 'Data Structures Midterm', 'CoSc2011', 35.00, '/mock/files/ds_midterm.pdf');
                stmt.run(crypto.randomUUID(), 'Database Management', 'CoSc3021', 40.00, '/mock/files/db_exam.pdf');
                stmt.finalize();
            }
        });
    });
}

// Wrapper for async/await support since sqlite3 uses callbacks
module.exports = {
    query: (text, params = []) => {
        return new Promise((resolve, reject) => {
            if (text.trim().toUpperCase().startsWith('SELECT')) {
                db.all(text, params, (err, rows) => {
                    if (err) reject(err);
                    else resolve({ rows });
                });
            } else {
                db.run(text, params, function (err) {
                    if (err) reject(err);
                    else resolve({ rows: [] });
                });
            }
        });
    }
};
