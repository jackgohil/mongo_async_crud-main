const express = require('express');
const router = express.Router();
const wingsController = require('../../controllers/wingsController');

// /my must come before /:storyId
router.route('/my')
    .get(wingsController.getMyWings);

router.route('/')
    .post(wingsController.giveWing);

router.route('/:storyId')
    .delete(wingsController.removeWing);

module.exports = router;
