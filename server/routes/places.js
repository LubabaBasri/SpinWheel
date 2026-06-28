const express = require('express');
const router = express.Router();
const controller = require('../controllers/placeController');
const { validateName } = require('../validators/basicValidator');

router.get('/', controller.getPlaces);
router.post('/', validateName, controller.addPlace);
router.put('/:id', validateName, controller.updatePlace);
router.delete('/:id', controller.deletePlace);
module.exports = router;