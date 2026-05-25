const express = require('express');
const router = express.Router();
const reportsController = require('../../controllers/reportsController');
const ROLES_LIST = require('../../config/roles_list');
const verifyRoles = require('../../middleware/verifyRoles');

router.route('/')
    .post(reportsController.submitReport)
    .get(verifyRoles(ROLES_LIST.Admin), reportsController.getAllReports);

router.route('/:id')
    .delete(verifyRoles(ROLES_LIST.Admin), reportsController.deleteReport);

module.exports = router;
