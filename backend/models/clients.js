const mongoose = require('mongoose');

const ClientSchema = mongoose.Schema(
    {
        type: {
            type: String,
            enum: ['individual', 'company'],
            required: true,
            default: 'individual'
        },

        // Individual client fields
        name: {
            type: String,
            required: function() { return this.type === 'individual'; }
        },

        // Company client fields
        entreprise: {
            type: String,
            required: function() { return this.type === 'company'; }
        },

        ice: {
            type: String,
            required: function() { return this.type === 'company'; }
        },

        rc: {
            type: String,
            required: function() { return this.type === 'company'; }
        },

        // Common fields
        phone: {
            type: String,
            required: true,
        },

        email: {
            type: String,
            required: true,
        },

        adresse: {
            type: String
        },

        // Legacy field for backward compatibility
        cin: {
            type: String,
        }
    },
    {
        timestamps: true,
    }
);

const Client = mongoose.model("Client", ClientSchema);

module.exports = Client;