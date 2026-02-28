const mongoose = require('mongoose');

const MemberSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },

        job: {
            type: String,
            required: true,
        },

        // status field removed - no longer required

        type: {
            type: String,
            required: true,
        },

        phone: {
            type: String,
            required: true,
        },

        email: {
            type: String,
            required: true,
        }
    },
    {
        timestamps : true,
    }
);

const Member = mongoose.model("Member", MemberSchema);

module.exports = Member;