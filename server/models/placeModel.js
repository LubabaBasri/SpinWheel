const pool = require('../db');
exports.getAll = () => pool.query('SELECT * FROM places ORDER BY created_at DESC');
exports.create = (name) => pool.query('INSERT INTO places (name) VALUES ($1) RETURNING *', [name]);
exports.update = (id, name) => pool.query('UPDATE places SET name=$1 WHERE id=$2 RETURNING *', [name, id]);
exports.delete = (id) => pool.query('DELETE FROM places WHERE id=$1', [id]);