const express = require('express');
const router = express.Router();
const controller = require('../controllers/spinhistoryController');

router.get('/', controller.getHistory);
router.post('/', controller.addHistory);
router.delete('/:id', controller.deleteHistory);
module.exports = router;