const express = require('express');
const router = express.Router();
const controller = require('../controllers/friendController');
const { validateName } = require('../validators/basicValidator');

router.get('/', controller.getFriends);
router.post('/', validateName, controller.addFriend);
router.put('/:id', validateName, controller.updateFriend);
router.delete('/:id', controller.deleteFriend);
module.exports = router;