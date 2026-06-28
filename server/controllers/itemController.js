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