const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const pushTokenSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    token: {
        type: String,
        required: true,
        unique: true
    },
    platform: {
        type: String,
        enum: ['ios', 'android', 'web']
    }
}, { timestamps: true });

module.exports = mongoose.model('PushToken', pushTokenSchema);
