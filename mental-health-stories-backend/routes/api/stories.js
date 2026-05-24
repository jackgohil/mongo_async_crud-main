const express = require('express');
const router = express.Router();
const storiesController = require('../../controllers/storiesController');
const ROLES_LIST = require('../../config/roles_list');
const verifyRoles = require('../../middleware/verifyRoles');

// Static routes must come before /:id to avoid route shadowing
router.route('/featured/promote')
    .post(verifyRoles(ROLES_LIST.Admin), storiesController.promoteMonthlyFeatured);

router.route('/featured')
    .get(storiesController.getFeaturedStories);

router.route('/')
    .get(storiesController.getAllStories)
    .post(storiesController.createStory);

router.route('/:id/feature')
    .patch(verifyRoles(ROLES_LIST.Admin), storiesController.featureStory);

router.route('/:id')
    .get(storiesController.getStory)
    .put(storiesController.updateStory)
    .delete(storiesController.deleteStory);

module.exports = router;
