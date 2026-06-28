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