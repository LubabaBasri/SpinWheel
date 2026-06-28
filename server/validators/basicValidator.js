exports.validateName = (req, res, next) => {
  if (!req.body.name || typeof req.body.name !== 'string' || !req.body.name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  next();
};