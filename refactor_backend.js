const fs = require('fs');
const path = require('path');

const write = (p, content) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content.trim());
};

// --- MODELS ---
write('server/models/friendModel.js', `
const pool = require('../db');
exports.getAll = () => pool.query('SELECT * FROM friends ORDER BY created_at ASC');
exports.create = (name, color) => pool.query('INSERT INTO friends (name, color) VALUES ($1, $2) RETURNING *', [name, color || '#7c3aed']);
exports.update = (id, name, color) => pool.query('UPDATE friends SET name=$1, color=$2 WHERE id=$3 RETURNING *', [name, color, id]);
exports.delete = (id) => pool.query('DELETE FROM friends WHERE id=$1', [id]);
`);

write('server/models/placeModel.js', `
const pool = require('../db');
exports.getAll = () => pool.query('SELECT * FROM places ORDER BY created_at DESC');
exports.create = (name) => pool.query('INSERT INTO places (name) VALUES ($1) RETURNING *', [name]);
exports.update = (id, name) => pool.query('UPDATE places SET name=$1 WHERE id=$2 RETURNING *', [name, id]);
exports.delete = (id) => pool.query('DELETE FROM places WHERE id=$1', [id]);
`);

write('server/models/itemModel.js', `
const pool = require('../db');
exports.getByPlace = (placeId) => pool.query('SELECT * FROM items WHERE place_id = $1 ORDER BY created_at ASC', [placeId]);
exports.create = (placeId, name, price) => pool.query('INSERT INTO items (place_id, name, price) VALUES ($1, $2, $3) RETURNING *', [placeId, name, price]);
exports.update = (id, name, price) => pool.query('UPDATE items SET name=$1, price=$2 WHERE id=$3 RETURNING *', [name, price, id]);
exports.delete = (id) => pool.query('DELETE FROM items WHERE id=$1', [id]);
`);

write('server/models/spinhistoryModel.js', `
const pool = require('../db');
exports.getAll = () => pool.query('SELECT * FROM spin_history ORDER BY spun_at DESC LIMIT 10');
exports.create = (winnerName, totalBill, placeName) => pool.query('INSERT INTO spin_history (winner_name, total_bill, place_name) VALUES ($1, $2, $3) RETURNING *', [winnerName, totalBill, placeName]);
exports.delete = (id) => pool.query('DELETE FROM spin_history WHERE id=$1', [id]);
`);

// --- CONTROLLERS ---
write('server/controllers/friendController.js', `
const friendModel = require('../models/friendModel');
exports.getFriends = async (req, res, next) => {
  try { res.json((await friendModel.getAll()).rows); } catch (err) { next(err); }
};
exports.addFriend = async (req, res, next) => {
  try { res.json((await friendModel.create(req.body.name, req.body.color)).rows[0]); } catch (err) { next(err); }
};
exports.updateFriend = async (req, res, next) => {
  try { res.json((await friendModel.update(req.params.id, req.body.name, req.body.color)).rows[0]); } catch (err) { next(err); }
};
exports.deleteFriend = async (req, res, next) => {
  try { await friendModel.delete(req.params.id); res.json({ message: 'Deleted' }); } catch (err) { next(err); }
};
`);

write('server/controllers/placeController.js', `
const placeModel = require('../models/placeModel');
exports.getPlaces = async (req, res, next) => {
  try { res.json((await placeModel.getAll()).rows); } catch (err) { next(err); }
};
exports.addPlace = async (req, res, next) => {
  try { res.json((await placeModel.create(req.body.name)).rows[0]); } catch (err) { next(err); }
};
exports.updatePlace = async (req, res, next) => {
  try { res.json((await placeModel.update(req.params.id, req.body.name)).rows[0]); } catch (err) { next(err); }
};
exports.deletePlace = async (req, res, next) => {
  try { await placeModel.delete(req.params.id); res.json({ message: 'Deleted' }); } catch (err) { next(err); }
};
`);

write('server/controllers/itemController.js', `
const itemModel = require('../models/itemModel');
exports.getItems = async (req, res, next) => {
  try { res.json((await itemModel.getByPlace(req.params.placeId)).rows); } catch (err) { next(err); }
};
exports.addItem = async (req, res, next) => {
  try { res.json((await itemModel.create(req.body.place_id, req.body.name, req.body.price)).rows[0]); } catch (err) { next(err); }
};
exports.updateItem = async (req, res, next) => {
  try { res.json((await itemModel.update(req.params.id, req.body.name, req.body.price)).rows[0]); } catch (err) { next(err); }
};
exports.deleteItem = async (req, res, next) => {
  try { await itemModel.delete(req.params.id); res.json({ message: 'Deleted' }); } catch (err) { next(err); }
};
`);

write('server/controllers/spinhistoryController.js', `
const spinhistoryModel = require('../models/spinhistoryModel');
exports.getHistory = async (req, res, next) => {
  try { res.json((await spinhistoryModel.getAll()).rows); } catch (err) { next(err); }
};
exports.addHistory = async (req, res, next) => {
  try { res.json((await spinhistoryModel.create(req.body.winner_name, req.body.total_bill, req.body.place_name)).rows[0]); } catch (err) { next(err); }
};
exports.deleteHistory = async (req, res, next) => {
  try { await spinhistoryModel.delete(req.params.id); res.json({ message: 'Deleted' }); } catch (err) { next(err); }
};
`);

// --- MIDDLEWARES & VALIDATORS ---
write('server/middlewares/errorHandler.js', `
exports.errorHandler = (err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Server Error' });
};
`);

write('server/validators/basicValidator.js', `
exports.validateName = (req, res, next) => {
  if (!req.body.name || typeof req.body.name !== 'string' || !req.body.name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  next();
};
`);

// --- ROUTES ---
write('server/routes/friends.js', `
const express = require('express');
const router = express.Router();
const controller = require('../controllers/friendController');
const { validateName } = require('../validators/basicValidator');

router.get('/', controller.getFriends);
router.post('/', validateName, controller.addFriend);
router.put('/:id', validateName, controller.updateFriend);
router.delete('/:id', controller.deleteFriend);
module.exports = router;
`);

write('server/routes/places.js', `
const express = require('express');
const router = express.Router();
const controller = require('../controllers/placeController');
const { validateName } = require('../validators/basicValidator');

router.get('/', controller.getPlaces);
router.post('/', validateName, controller.addPlace);
router.put('/:id', validateName, controller.updatePlace);
router.delete('/:id', controller.deletePlace);
module.exports = router;
`);

write('server/routes/items.js', `
const express = require('express');
const router = express.Router();
const controller = require('../controllers/itemController');
const { validateName } = require('../validators/basicValidator');

router.get('/:placeId', controller.getItems);
router.post('/', validateName, controller.addItem);
router.put('/:id', validateName, controller.updateItem);
router.delete('/:id', controller.deleteItem);
module.exports = router;
`);

write('server/routes/spinhistory.js', `
const express = require('express');
const router = express.Router();
const controller = require('../controllers/spinhistoryController');

router.get('/', controller.getHistory);
router.post('/', controller.addHistory);
router.delete('/:id', controller.deleteHistory);
module.exports = router;
`);

// Modify index.js to use errorHandler
let indexJs = fs.readFileSync('server/index.js', 'utf8');
if (!indexJs.includes('errorHandler')) {
  indexJs = indexJs.replace(/const PORT/, "const { errorHandler } = require('./middlewares/errorHandler');\\n\\napp.use(errorHandler);\\n\\nconst PORT");
  fs.writeFileSync('server/index.js', indexJs);
}

console.log('Backend refactored successfully.');
