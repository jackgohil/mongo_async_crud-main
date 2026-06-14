const express = require('express');
const router = express.Router();
const profileController = require('../../controllers/profileController');

router.route('/password')
    .put(profileController.changePassword);

router.route('/me')
    .get(profileController.getMe);

router.route('/push-token')
    .post(profileController.registerPushToken)
    .delete(profileController.deletePushToken);

module.exports = router;
