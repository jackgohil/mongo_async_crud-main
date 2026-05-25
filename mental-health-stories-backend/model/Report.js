const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const reportSchema = new Schema({
    story: {
        type: Schema.Types.ObjectId,
        ref: 'Story',
        required: true
    },
    reportedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reason: {
        type: String,
        enum: ['harmful', 'spam', 'misinformation', 'other'],
        required: true
    }
}, { timestamps: true });

reportSchema.index({ story: 1, reportedBy: 1 }, { unique: true });

module.exports = mongoose.model('Report', reportSchema);
