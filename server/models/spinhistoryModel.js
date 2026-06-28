const pool = require('../db');
exports.getAll = () => pool.query('SELECT * FROM spin_history ORDER BY spun_at DESC LIMIT 10');
exports.create = (winnerName, totalBill, placeName) => pool.query('INSERT INTO spin_history (winner_name, total_bill, place_name) VALUES ($1, $2, $3) RETURNING *', [winnerName, totalBill, placeName]);
exports.delete = (id) => pool.query('DELETE FROM spin_history WHERE id=$1', [id]);