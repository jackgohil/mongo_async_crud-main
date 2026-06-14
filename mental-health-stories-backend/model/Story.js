const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const CATEGORIES = ['anxiety', 'depression', 'trauma', 'grief', 'relationships', 'addiction', 'other'];

const storySchema = new Schema({
    author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        maxlength: 200
    },
    content: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: CATEGORIES,
        required: true
    },
    isAnonymous: {
        type: Boolean,
        default: true
    },
    wingCount: {
        type: Number,
        default: 0
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    featuredAt: Date,
    featuredMonth: String
}, { timestamps: true });

storySchema.index({ featuredMonth: 1, wingCount: -1 });
storySchema.index({ category: 1, createdAt: -1 });
storySchema.index({ isFeatured: 1, featuredAt: -1 });

module.exports = mongoose.model('Story', storySchema);
