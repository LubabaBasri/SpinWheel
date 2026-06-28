const pool = require('../db');
exports.getByPlace = (placeId) => pool.query('SELECT * FROM items WHERE place_id = $1 ORDER BY created_at ASC', [placeId]);
exports.create = (placeId, name, price) => pool.query('INSERT INTO items (place_id, name, price) VALUES ($1, $2, $3) RETURNING *', [placeId, name, price]);
exports.update = (id, name, price) => pool.query('UPDATE items SET name=$1, price=$2 WHERE id=$3 RETURNING *', [name, price, id]);
exports.delete = (id) => pool.query('DELETE FROM items WHERE id=$1', [id]);