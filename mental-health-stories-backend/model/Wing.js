const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const wingSchema = new Schema({
    story: {
        type: Schema.Types.ObjectId,
        ref: 'Story',
        required: true
    },
    givenBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

wingSchema.index({ story: 1, givenBy: 1 }, { unique: true });

module.exports = mongoose.model('Wing', wingSchema);
