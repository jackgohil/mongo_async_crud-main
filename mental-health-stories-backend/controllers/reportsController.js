const Report = require('../model/Report');
const Story = require('../model/Story');
const User = require('../model/User');

const submitReport = async (req, res) => {
    const { storyId, reason } = req.body;
    if (!storyId || !reason) return res.status(400).json({ message: 'storyId and reason are required.' });

    const validReasons = ['harmful', 'spam', 'misinformation', 'other'];
    if (!validReasons.includes(reason)) {
        return res.status(400).json({ message: `reason must be one of: ${validReasons.join(', ')}` });
    }

    const story = await Story.findOne({ _id: storyId }).exec();
    if (!story) return res.status(404).json({ message: 'Story not found.' });

    const foundUser = await User.findOne({ username: req.user }).exec();
    if (!foundUser) return res.sendStatus(401);

    if (story.author.toString() === foundUser._id.toString()) {
        return res.status(403).json({ message: 'You cannot report your own story.' });
    }

    const existing = await Report.findOne({ story: storyId, reportedBy: foundUser._id }).exec();
    if (existing) return res.status(409).json({ message: 'You have already reported this story.' });

    const report = await Report.create({
        story: storyId,
        reportedBy: foundUser._id,
        reason
    });

    res.status(201).json(report);
};

const getAllReports = async (req, res) => {
    const reports = await Report.find()
        .populate('story', 'title')
        .populate('reportedBy', 'username')
        .sort({ createdAt: -1 })
        .exec();

    res.json(reports);
};

const deleteReport = async (req, res) => {
    if (!req.params?.id) return res.status(400).json({ message: 'Report ID is required.' });

    const report = await Report.findOne({ _id: req.params.id }).exec();
    if (!report) return res.sendStatus(204);

    await report.deleteOne();
    res.sendStatus(204);
};

module.exports = { submitReport, getAllReports, deleteReport };
