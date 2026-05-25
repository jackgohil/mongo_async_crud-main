const User = require('../model/User');
const PushToken = require('../model/PushToken');
const bcrypt = require('bcrypt');

const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'currentPassword and newPassword are required.' });
    }

    const foundUser = await User.findOne({ username: req.user }).exec();
    if (!foundUser) return res.sendStatus(401);

    const match = await bcrypt.compare(currentPassword, foundUser.password);
    if (!match) return res.status(401).json({ message: 'Current password is incorrect.' });

    foundUser.password = await bcrypt.hash(newPassword, 10);
    await foundUser.save();

    res.json({ message: 'Password updated successfully.' });
};

const getMe = async (req, res) => {
    const foundUser = await User.findOne({ username: req.user }).exec();
    if (!foundUser) return res.sendStatus(401);

    res.json({
        username: foundUser.username,
        wingsEarned: foundUser.wingsEarned,
        storiesShared: foundUser.storiesShared,
        roles: foundUser.roles
    });
};

const registerPushToken = async (req, res) => {
    const { token, platform } = req.body;
    if (!token) return res.status(400).json({ message: 'token is required.' });

    const foundUser = await User.findOne({ username: req.user }).exec();
    if (!foundUser) return res.sendStatus(401);

    await PushToken.findOneAndUpdate(
        { token },
        { user: foundUser._id, token, platform },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    ).exec();

    res.sendStatus(201);
};

const deletePushToken = async (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(400).json({ message: 'token is required.' });

    await PushToken.findOneAndDelete({ token }).exec();
    res.sendStatus(204);
};

module.exports = { changePassword, getMe, registerPushToken, deletePushToken };
