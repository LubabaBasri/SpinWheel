const pool = require('../db');
exports.getAll = () => pool.query('SELECT * FROM friends ORDER BY created_at ASC');
exports.create = (name, color) => pool.query('INSERT INTO friends (name, color) VALUES ($1, $2) RETURNING *', [name, color || '#7c3aed']);
exports.update = (id, name, color) => pool.query('UPDATE friends SET name=$1, color=$2 WHERE id=$3 RETURNING *', [name, color, id]);
exports.delete = (id) => pool.query('DELETE FROM friends WHERE id=$1', [id]);