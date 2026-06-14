const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const commentSchema = new Schema({
    story: {
        type: Schema.Types.ObjectId,
        ref: 'Story',
        required: true
    },
    author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true,
        maxlength: 1000
    },
    isAnonymous: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Comment', commentSchema);
