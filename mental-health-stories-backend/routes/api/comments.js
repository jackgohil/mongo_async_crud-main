const express = require('express');
const router = express.Router({ mergeParams: true });
const commentsController = require('../../controllers/commentsController');

router.route('/')
    .get(commentsController.getComments)
    .post(commentsController.createComment);

router.route('/:commentId')
    .delete(commentsController.deleteComment);

module.exports = router;
