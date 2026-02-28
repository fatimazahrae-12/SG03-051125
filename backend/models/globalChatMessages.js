const mongoose = require("mongoose");

const GlobalChatMessageSchema = new mongoose.Schema({
  // Conversation identifier (combination of two user IDs)
  conversationId: {
    type: String,
    required: true,
    index: true
  },
  
  // Sender information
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
  
  // Receiver information
  receiverId: {
    type: String,
    required: true
  },
  receiverType: {
    type: String,
    enum: ['admin', 'membre'],
    required: true
  },
  receiverName: {
    type: String,
    required: true
  },
  
  // Message content
  content: {
    type: String,
    required: false,
    trim: true
  },
  
  // Message metadata
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  // Read status tracking
  readStatus: {
    type: String,
    enum: ['unread', 'read'],
    default: 'unread'
  },
  readAt: {
    type: Date
  },
  
  // Message type for future extensions
  messageType: {
    type: String,
    enum: ['text', 'file', 'system'],
    default: 'text'
  },
  
  // Optional file attachments
  attachments: [{
    filename: String,
    originalName: String,
    mimeType: String,
    size: Number,
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  
  // Edit and Delete tracking
  isEdited: {
    type: Boolean,
    default: false
  },
  isDeletedForAll: {
    type: Boolean,
    default: false
  },
  deletedFor: [{
    type: String // User IDs who deleted this message for themselves
  }]
}, {
  timestamps: true
});

// Indexes for efficient querying
GlobalChatMessageSchema.index({ conversationId: 1, timestamp: -1 });
GlobalChatMessageSchema.index({ receiverId: 1, readStatus: 1 });
GlobalChatMessageSchema.index({ senderId: 1, timestamp: -1 });

// Virtual for generating conversation ID (sorted user IDs)
GlobalChatMessageSchema.virtual('generatedConversationId').get(function() {
  const userIds = [this.senderId, this.receiverId].sort();
  return `${userIds[0]}_${userIds[1]}`;
});

module.exports = mongoose.model("GlobalChatMessage", GlobalChatMessageSchema);