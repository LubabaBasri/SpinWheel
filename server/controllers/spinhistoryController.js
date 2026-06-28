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