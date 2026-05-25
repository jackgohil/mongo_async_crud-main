const Comment = require('../model/Comment');
const Story = require('../model/Story');
const User = require('../model/User');
const ROLES_LIST = require('../config/roles_list');

const sanitizeComment = (comment) => {
    const obj = comment.toObject ? comment.toObject() : { ...comment };
    if (obj.isAnonymous) delete obj.author;
    return obj;
};

const getComments = async (req, res) => {
    const { storyId } = req.params;
    if (!storyId) return res.status(400).json({ message: 'storyId is required.' });

    const comments = await Comment.find({ story: storyId })
        .populate('author', 'username')
        .sort({ createdAt: -1 })
        .exec();

    const sanitized = comments.map(sanitizeComment);
    res.json(sanitized);
};

const createComment = async (req, res) => {
    const { storyId } = req.params;
    const { content, isAnonymous } = req.body;

    if (!storyId) return res.status(400).json({ message: 'storyId is required.' });
    if (!content) return res.status(400).json({ message: 'content is required.' });

    const story = await Story.findOne({ _id: storyId }).exec();
    if (!story) return res.status(404).json({ message: 'Story not found.' });

    const foundUser = await User.findOne({ username: req.user }).exec();
    if (!foundUser) return res.sendStatus(401);

    const comment = await Comment.create({
        story: storyId,
        author: foundUser._id,
        content,
        isAnonymous: isAnonymous !== undefined ? isAnonymous : true
    });

    const populated = await comment.populate('author', 'username');
    res.status(201).json(sanitizeComment(populated));
};

const deleteComment = async (req, res) => {
    const { commentId } = req.params;
    if (!commentId) return res.status(400).json({ message: 'commentId is required.' });

    const comment = await Comment.findOne({ _id: commentId }).exec();
    if (!comment) return res.sendStatus(204);

    const foundUser = await User.findOne({ username: req.user }).exec();
    if (!foundUser) return res.sendStatus(401);

    const isAdmin = req.roles.includes(ROLES_LIST.Admin);
    if (comment.author.toString() !== foundUser._id.toString() && !isAdmin) {
        return res.status(403).json({ message: 'You can only delete your own comments.' });
    }

    await comment.deleteOne();
    res.sendStatus(204);
};

module.exports = { getComments, createComment, deleteComment };
