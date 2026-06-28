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