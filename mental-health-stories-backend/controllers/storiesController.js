const Story = require('../model/Story');
const Wing = require('../model/Wing');
const User = require('../model/User');
const ROLES_LIST = require('../config/roles_list');
const { isLastWeekOfMonth, promoteCurrentMonthFeatured } = require('../utils/featuredPromotion');

const sanitizeStory = (story) => {
    const obj = story.toObject ? story.toObject() : { ...story };
    if (obj.isAnonymous) delete obj.author;
    return obj;
};

const getAllStories = async (req, res) => {
    const { category, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (category) filter.category = category;

    const skip = (Number(page) - 1) * Number(limit);
    const [stories, total] = await Promise.all([
        Story.find(filter)
            .populate('author', 'username')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit))
            .exec(),
        Story.countDocuments(filter).exec()
    ]);

    const sanitized = stories.map(sanitizeStory);
    res.json({ stories: sanitized, total, page: Number(page), limit: Number(limit) });
};

const createStory = async (req, res) => {
    const { title, content, category, isAnonymous } = req.body;
    if (!title || !content || !category) {
        return res.status(400).json({ message: 'Title, content, and category are required.' });
    }

    const validCategories = ['anxiety', 'depression', 'trauma', 'grief', 'relationships', 'addiction', 'other'];
    if (!validCategories.includes(category)) {
        return res.status(400).json({ message: `Category must be one of: ${validCategories.join(', ')}` });
    }

    const foundUser = await User.findOne({ username: req.user }).exec();
    if (!foundUser) return res.sendStatus(401);

    const story = await Story.create({
        author: foundUser._id,
        title,
        content,
        category,
        isAnonymous: isAnonymous !== undefined ? isAnonymous : true
    });

    await User.findByIdAndUpdate(foundUser._id, { $inc: { storiesShared: 1 } }).exec();

    res.status(201).json(sanitizeStory(story));
};

const getFeaturedStories = async (req, res) => {
    const stories = await Story.find({ isFeatured: true })
        .populate('author', 'username')
        .sort({ featuredAt: -1 })
        .exec();

    const sanitized = stories.map(sanitizeStory);
    const lastWeek = isLastWeekOfMonth();
    res.json({ stories: sanitized, isLastWeekOfMonth: lastWeek });
};

const promoteMonthlyFeatured = async (req, res) => {
    const { force } = req.body;
    if (!isLastWeekOfMonth() && !force) {
        return res.status(403).json({ message: 'Monthly promotion is only available during the last week of the month. Pass { force: true } to override.' });
    }

    const result = await promoteCurrentMonthFeatured();
    res.json({ message: `Promoted ${result.promoted} stories for ${result.yearMonth}`, ...result });
};

const getStory = async (req, res) => {
    if (!req.params?.id) return res.status(400).json({ message: 'Story ID is required.' });

    const story = await Story.findOne({ _id: req.params.id })
        .populate('author', 'username')
        .exec();
    if (!story) return res.sendStatus(204);

    res.json(sanitizeStory(story));
};

const updateStory = async (req, res) => {
    if (!req.params?.id) return res.status(400).json({ message: 'Story ID is required.' });

    const story = await Story.findOne({ _id: req.params.id }).exec();
    if (!story) return res.sendStatus(204);

    const foundUser = await User.findOne({ username: req.user }).exec();
    if (!foundUser) return res.sendStatus(401);

    if (story.author.toString() !== foundUser._id.toString()) {
        return res.status(403).json({ message: 'You can only edit your own stories.' });
    }

    if (req.body.title !== undefined) story.title = req.body.title;
    if (req.body.content !== undefined) story.content = req.body.content;
    if (req.body.category !== undefined) story.category = req.body.category;
    if (req.body.isAnonymous !== undefined) story.isAnonymous = req.body.isAnonymous;

    await story.save();
    res.json(sanitizeStory(story));
};

const deleteStory = async (req, res) => {
    if (!req.params?.id) return res.status(400).json({ message: 'Story ID is required.' });

    const story = await Story.findOne({ _id: req.params.id }).exec();
    if (!story) return res.sendStatus(204);

    const foundUser = await User.findOne({ username: req.user }).exec();
    if (!foundUser) return res.sendStatus(401);

    const isAdmin = req.roles.includes(ROLES_LIST.Admin);
    if (story.author.toString() !== foundUser._id.toString() && !isAdmin) {
        return res.status(403).json({ message: 'You can only delete your own stories.' });
    }

    await Promise.all([
        Wing.deleteMany({ story: story._id }).exec(),
        User.findByIdAndUpdate(story.author, {
            $inc: { wingsEarned: -story.wingCount, storiesShared: -1 }
        }).exec()
    ]);

    await story.deleteOne();
    res.sendStatus(204);
};

const featureStory = async (req, res) => {
    if (!req.params?.id) return res.status(400).json({ message: 'Story ID is required.' });

    const story = await Story.findOne({ _id: req.params.id }).exec();
    if (!story) return res.sendStatus(204);

    const now = new Date();
    const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    story.isFeatured = !story.isFeatured;
    if (story.isFeatured) {
        story.featuredAt = now;
        story.featuredMonth = yearMonth;
    }

    await story.save();
    res.json(sanitizeStory(story));
};

module.exports = {
    getAllStories,
    createStory,
    getFeaturedStories,
    promoteMonthlyFeatured,
    getStory,
    updateStory,
    deleteStory,
    featureStory
};
