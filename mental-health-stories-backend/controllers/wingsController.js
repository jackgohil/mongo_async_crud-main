const Wing = require('../model/Wing');
const Story = require('../model/Story');
const User = require('../model/User');
const PushToken = require('../model/PushToken');
const { sendPushNotification } = require('../utils/sendPushNotification');

const giveWing = async (req, res) => {
    const { storyId } = req.body;
    if (!storyId) return res.status(400).json({ message: 'storyId is required.' });

    const story = await Story.findOne({ _id: storyId }).exec();
    if (!story) return res.status(404).json({ message: 'Story not found.' });

    const currentUser = await User.findOne({ username: req.user }).exec();
    if (!currentUser) return res.sendStatus(401);

    if (story.author.toString() === currentUser._id.toString()) {
        return res.status(403).json({ message: 'You cannot give a wing to your own story.' });
    }

    const existing = await Wing.findOne({ story: storyId, givenBy: currentUser._id }).exec();
    if (existing) return res.status(409).json({ message: 'You have already winged this story.' });

    const wing = await Wing.create({ story: storyId, givenBy: currentUser._id });

    await Promise.all([
        Story.findByIdAndUpdate(storyId, { $inc: { wingCount: 1 } }).exec(),
        User.findByIdAndUpdate(story.author, { $inc: { wingsEarned: 1 } }).exec()
    ]);

    const authorTokenDocs = await PushToken.find({ user: story.author }).exec();
    const authorTokens = authorTokenDocs.map(doc => doc.token);
    sendPushNotification(
        authorTokens,
        'Someone gave you a wing! 🪽',
        `Your story "${story.title}" inspired someone.`
    ).catch(err => console.error('Push notification error:', err.message));

    res.status(201).json(wing);
};

const removeWing = async (req, res) => {
    if (!req.params?.storyId) return res.status(400).json({ message: 'storyId is required.' });

    const currentUser = await User.findOne({ username: req.user }).exec();
    if (!currentUser) return res.sendStatus(401);

    const wing = await Wing.findOne({ story: req.params.storyId, givenBy: currentUser._id }).exec();
    if (!wing) return res.status(404).json({ message: 'Wing not found.' });

    const story = await Story.findById(req.params.storyId).exec();

    await wing.deleteOne();

    if (story) {
        await Promise.all([
            Story.findByIdAndUpdate(req.params.storyId, { $inc: { wingCount: -1 } }).exec(),
            User.findByIdAndUpdate(story.author, { $inc: { wingsEarned: -1 } }).exec()
        ]);
    }

    res.sendStatus(204);
};

const getMyWings = async (req, res) => {
    const currentUser = await User.findOne({ username: req.user }).exec();
    if (!currentUser) return res.sendStatus(401);

    const wings = await Wing.find({ givenBy: currentUser._id })
        .populate('story', 'title category wingCount isFeatured isAnonymous createdAt')
        .sort({ createdAt: -1 })
        .exec();

    res.json(wings);
};

module.exports = { giveWing, removeWing, getMyWings };
