const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    roles: {
        User: {
            type: Number,
            default: 2001
        },
        Admin: Number
    },
    refreshToken: String,
    wingsEarned: {
        type: Number,
        default: 0
    },
    storiesShared: {
        type: Number,
        default: 0
    }
});

module.exports = mongoose.model('User', userSchema);
