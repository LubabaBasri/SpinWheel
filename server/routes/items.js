const express = require('express');
const router = express.Router();
const controller = require('../controllers/itemController');
const { validateName } = require('../validators/basicValidator');

router.get('/:placeId', controller.getItems);
router.post('/', validateName, controller.addItem);
router.put('/:id', validateName, controller.updateItem);
router.delete('/:id', controller.deleteItem);
module.exports = router;