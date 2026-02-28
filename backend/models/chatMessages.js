const mongoose = require("mongoose");

const AttachmentSchema = new mongoose.Schema({
  filename: String,
  originalName: String,
  mimeType: String,
  size: Number,
  url: String,
  uploadedAt: { type: Date, default: Date.now }
}, { _id: false });

const ChatMessageSchema = new mongoose.Schema({
  assignationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignation',
    required: true,
    index: true
  },
  senderId: {
    type: String,
    required: true
  },
  senderType: {
    type: String,
    enum: ['admin', 'membre'],
    required: true
  },
  senderName: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true,
    trim: true
  },
  attachments: [AttachmentSchema],
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  readStatus: {
    type: String,
    enum: ['unread', 'read'],
    default: 'unread'
  },
  readBy: [{
    userId: String,
    readAt: Date
  }]
}, {
  timestamps: true
});

// Index for efficient querying
ChatMessageSchema.index({ assignationId: 1, timestamp: 1 });
ChatMessageSchema.index({ assignationId: 1, readStatus: 1 });

module.exports = mongoose.model("ChatMessage", ChatMessageSchema);