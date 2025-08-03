const express = require('express');
const db = require('../db');
const router = express.Router();

// Add to cart
router.post('/add', (req, res) => {
    const { userId, bookId } = req.body;
    db.query('INSERT INTO cart (user_id, book_id) VALUES (?, ?)', [userId, bookId], (err) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json({ message: 'Book added to cart' });
    });
});

// View cart
router.get('/:userId', (req, res) => {
    const { userId } = req.params;
    db.query('SELECT b.* FROM cart c JOIN books b ON c.book_id = b.id WHERE c.user_id = ?', [userId], (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json(results);
    });
});

// Buy product
router.post('/buy', (req, res) => {
    const { userId, bookId } = req.body;
    db.query('INSERT INTO orders (user_id, book_id) VALUES (?, ?)', [userId, bookId], (err) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json({ message: 'Book purchased successfully' });
    });
});

// Remove item from cart
router.post("/remove", (req, res) => {
    const { userId, bookId } = req.body;
    if (!userId || !bookId) {
        return res.status(400).json({ error: "Missing userId or bookId" });
    }

    const sql = "DELETE FROM cart WHERE user_id = ? AND book_id = ?";
    db.query(sql, [userId, bookId], (err, result) => {
        if (err) {
            console.error("Error removing from cart:", err);
            return res.status(500).json({ error: "Database error" });
        }
        res.json({ success: true });
    });
});



module.exports = router;
