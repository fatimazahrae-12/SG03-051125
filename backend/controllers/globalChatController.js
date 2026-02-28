const GlobalChatMessage = require('../models/globalChatMessages.js');
const User = require('../models/users.js');
const Member = require('../models/membres.js');
const Assignation = require('../models/assignations.js');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Helper function to build absolute file URL
const getFileUrl = (filename) => {
  const backendUrl = process.env.BACKEND_URL || 'http://localhost:5000';
  return `${backendUrl}/uploads/global-chat-attachments/${filename}`;
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/global-chat-attachments/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/png'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Type de fichier non autorisé. Seuls PDF, DOC, DOCX, TXT, JPG, PNG sont acceptés.'));
    }
  }
});

// Helper function to generate conversation ID
const generateConversationId = (userId1, userId2) => {
  const userIds = [userId1, userId2].sort();
  return `${userIds[0]}_${userIds[1]}`;
};

// Helper function to check if users can communicate
const canCommunicate = async (senderId, senderType, receiverId, receiverType) => {
  // Admins can communicate with anyone
  if (senderType === 'admin' || receiverType === 'admin') {
    return true;
  }
  
  // Members can communicate with other members (all of them)
  if (senderType === 'membre' && receiverType === 'membre') {
    return true; // Allow all member-to-member communication
  }
  
  return false;
};

// Send global chat message
const sendGlobalMessage = async (req, res) => {
  try {
    // Validate request object
    if (!req || !req.body || !req.user) {
      return res.status(400).json({ message: "Requête invalide" });
    }
    
    const { receiverId, receiverType, content } = req.body;
    const { id: senderId, role: senderType, name: senderName, memberId } = req.user;
    
    const actualSenderId = senderType === 'membre' ? memberId : senderId;
    const actualSenderType = senderType;
    
    // Log detailed message send info
    console.log('\n📧 SEND MESSAGE REQUEST:', {
      sender: {
        id: actualSenderId,
        type: actualSenderType,
        name: senderName
      },
      receiver: {
        id: receiverId,
        type: receiverType
      },
      content: content?.substring(0, 50) + '...',
      timestamp: new Date().toISOString()
    });
    
    // Validate input - better error messages
    if (!receiverId || !receiverType) {
      return res.status(400).json({ message: "Le destinataire et son type sont requis" });
    }
    
    const hasContent = content && String(content).trim();
    const hasFiles = req.files && req.files.length > 0;
    
    if (!hasContent && !hasFiles) {
      return res.status(400).json({ message: "Veuillez envoyer un message ou des fichiers" });
    }
    
    // Prevent sending messages to self
    if (actualSenderId === receiverId) {
      console.warn('❌ Attempt to send message to self:', actualSenderId);
      return res.status(400).json({ message: "Vous ne pouvez pas vous envoyer un message" });
    }
    
    // Get receiver details with error handling
    let receiverDoc, receiverName;
    try {
      if (receiverType === 'admin') {
        receiverDoc = await User.findById(receiverId);
        receiverName = receiverDoc?.name || 'Admin';
      } else {
        receiverDoc = await Member.findById(receiverId);
        receiverName = receiverDoc?.name || 'Membre';
      }
    } catch (dbError) {
      console.error('Database error fetching receiver:', dbError.message);
      return res.status(500).json({ message: "Erreur lors de la récupération du destinataire" });
    }
    
    if (!receiverDoc) {
      return res.status(404).json({ message: "Destinataire non trouvé" });
    }
    
    // Check communication permissions
    const isAllowed = await canCommunicate(
      actualSenderId, actualSenderType, 
      receiverId, receiverType
    );
    
    if (!isAllowed) {
      return res.status(403).json({ 
        message: "Vous n'êtes pas autorisé à communiquer avec cet utilisateur" 
      });
    }
    
    // Generate conversation ID
    const conversationId = generateConversationId(actualSenderId, receiverId);
    
    // Create message with trimmed content
    const message = new GlobalChatMessage({
      conversationId,
      senderId: actualSenderId,
      senderType: actualSenderType,
      senderName,
      receiverId,
      receiverType,
      receiverName,
      content: content ? content.trim() : '' // Allow empty content if files exist
    });
    
    // Handle attachments if any
    if (req.files && req.files.length > 0) {
      message.messageType = 'file';
      message.attachments = req.files.map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: getFileUrl(file.filename)
      }));
    }
    
    const savedMessage = await message.save();
    
    console.log('✅ Message saved to database:', {
      messageId: savedMessage._id,
      conversationId,
      senderName,
      receiverName
    });
    
    // Emit real-time notification via Socket.IO with error handling
    try {
      if (global.io && global.io.sockets) {
        const receiverRoomId = String(receiverId); // Convert to string for room matching
        const senderRoomId = String(actualSenderId); // Convert to string for room matching
        
        console.log(`📡 Socket.IO Status: Connected. Emitting to rooms:`, {
          senderRoom: senderRoomId,
          receiverRoom: receiverRoomId
        });
        
        // Emit to receiver's room
        global.io.to(receiverRoomId).emit('newGlobalMessage', {
          conversationId,
          message: savedMessage,
          sender: {
            id: actualSenderId,
            name: senderName,
            type: actualSenderType
          },
          receiver: {
            id: receiverId,
            name: receiverName,
            type: receiverType
          }
        });
        
        // Also emit to sender's room for sync
        global.io.to(senderRoomId).emit('messageSent', {
          conversationId,
          message: savedMessage
        });
        
        console.log(`✅ Chat notification emitted to receiver (${receiverRoomId}) and sender (${senderRoomId})`);
      } else {
        console.warn('⚠️  Socket.IO not initialized, notification not sent. Falling back to polling.');
      }
    } catch (socketError) {
      console.error('Socket.IO emission error:', socketError.message, socketError.stack);
      // Continue without breaking the request
    }
    
    // Transform message to include absolute URLs before sending
    const responseMessage = savedMessage.toObject();
    if (responseMessage.attachments && responseMessage.attachments.length > 0) {
      responseMessage.attachments = responseMessage.attachments.map(att => ({
        ...att,
        url: getFileUrl(att.filename)
      }));
    }
    
    res.status(201).json({
      message: "Message envoyé avec succès",
      data: responseMessage
    });
    
  } catch (error) {
    console.error("Erreur lors de l'envoi du message global:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get conversation messages
const getConversationMessages = async (req, res) => {
  try {
    const { otherUserId, otherUserType } = req.params;
    const { id: userId, role: userType, memberId } = req.user;
    
    const actualUserId = userType === 'membre' ? memberId : userId;
    
    // Generate conversation ID
    const conversationId = generateConversationId(actualUserId, otherUserId);
    
    // Check if communication is allowed
    const isAllowed = await canCommunicate(
      actualUserId, userType,
      otherUserId, otherUserType
    );
    
    if (!isAllowed) {
      return res.status(403).json({ 
        message: "Vous n'êtes pas autorisé à accéder à cette conversation" 
      });
    }
    
    // Get messages for this conversation - sort by newest first
    const messages = await GlobalChatMessage.find({ conversationId })
      .sort({ timestamp: -1 })
      .limit(100); // Limit to last 100 messages
    
    // Transform messages to include absolute file URLs
    const transformedMessages = messages.map(msg => {
      const msgObj = msg.toObject();
      if (msgObj.attachments && msgObj.attachments.length > 0) {
        msgObj.attachments = msgObj.attachments.map(att => ({
          ...att,
          url: getFileUrl(att.filename)
        }));
      }
      return msgObj;
    });
    
    // Mark messages as read (except sender's own messages)
    const unreadMessages = messages.filter(msg => 
      msg.receiverId === actualUserId && msg.readStatus === 'unread'
    );
    
    if (unreadMessages.length > 0) {
      await GlobalChatMessage.updateMany(
        { _id: { $in: unreadMessages.map(m => m._id) } },
        {
          $set: { 
            readStatus: 'read',
            readAt: new Date()
          }
        }
      );
    }
    
    res.status(200).json({
      message: "Messages récupérés avec succès",
      data: transformedMessages,
      conversationId
    });
    
  } catch (error) {
    console.error("Erreur lors de la récupération des messages:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get list of available users for chatting
const getAvailableUsers = async (req, res) => {
  try {
    const { id: userId, role: userType, memberId } = req.user;
    const actualUserId = userType === 'membre' ? memberId : userId;
    
    console.log('\n👥 FETCHING AVAILABLE USERS:', {
      currentUserId: actualUserId,
      userType,
      timestamp: new Date().toISOString()
    });
    
    let availableUsers = [];
    
    if (userType === 'admin') {
      // Admins can chat with all members
      const members = await Member.find({}).select('_id name job email');
      availableUsers = members.map(member => ({
        id: member._id,
        name: member.name,
        job: member.job,
        email: member.email,
        type: 'membre',
        canChat: true
      }));
      console.log(`✅ Admin fetched ${availableUsers.length} members for chat`);
    } else {
      // Members can see: admins (always) + all other members (permission checked on message send)
      const admins = await User.find({ role: 'admin' }).select('_id name email');
      const adminUsers = admins.map(admin => ({
        id: admin._id,
        name: admin.name || 'Admin',
        email: admin.email,
        type: 'admin',
        canChat: true,
        isAdmin: true
      }));
      
      // Get ALL members (not just colleagues) - permission will be checked when sending
      const allMembers = await Member.find({ 
        _id: { $ne: actualUserId } // Exclude self
      }).select('_id name job email');
      
      const memberUsers = allMembers.map(member => ({
        id: member._id,
        name: member.name,
        job: member.job,
        email: member.email,
        type: 'membre',
        canChat: true
      }));
      
      console.log(`✅ Member can see: ${adminUsers.length} admins and ${memberUsers.length} other members (total: ${adminUsers.length + memberUsers.length})`);
      availableUsers = [...adminUsers, ...memberUsers];
    }
    
    res.status(200).json({
      message: "Utilisateurs disponibles récupérés avec succès",
      data: availableUsers
    });
    
  } catch (error) {
    console.error("Erreur lors de la récupération des utilisateurs:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get unread message count
const getUnreadCount = async (req, res) => {
  try {
    const { id: userId, role: userType, memberId } = req.user;
    const actualUserId = userType === 'membre' ? memberId : userId;
    
    const unreadCount = await GlobalChatMessage.countDocuments({
      receiverId: actualUserId,
      readStatus: 'unread'
    });
    
    res.status(200).json({ unreadCount });
    
  } catch (error) {
    console.error("Erreur lors du comptage des messages non lus:", error);
    res.status(500).json({ message: error.message });
  }
};

// Mark messages as read
const markMessagesAsRead = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { id: userId, role: userType, memberId } = req.user;
    const actualUserId = userType === 'membre' ? memberId : userId;
    
    await GlobalChatMessage.updateMany(
      {
        conversationId: conversationId,
        receiverId: actualUserId,
        readStatus: 'unread'
      },
      {
        $set: {
          readStatus: 'read',
          readAt: new Date()
        }
      }
    );
    
    res.status(200).json({ message: "Messages marqués comme lus" });
    
  } catch (error) {
    console.error("Erreur lors du marquage des messages:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get recent conversations
const getRecentConversations = async (req, res) => {
  try {
    const { id: userId, role: userType, memberId } = req.user;
    const actualUserId = userType === 'membre' ? memberId : userId;
    
    console.log(`📋 Getting recent conversations for user:`, {
      userId,
      userType,
      memberId,
      actualUserId: actualUserId.toString()
    });
    
    // Get distinct conversation IDs where user is involved
    const conversations = await GlobalChatMessage.aggregate([
      {
        $match: {
          $or: [
            { senderId: actualUserId },
            { receiverId: actualUserId }
          ]
        }
      },
      {
        $sort: { timestamp: -1 }
      },
      {
        $group: {
          _id: "$conversationId",
          lastMessage: { $first: "$$ROOT" },
          lastMessageSenderId: { $first: "$senderId" },
          lastMessageTimestamp: { $first: "$timestamp" },
          unreadCount: {
            $sum: {
              $cond: [
                { 
                  $and: [
                    { $eq: ["$receiverId", actualUserId] },
                    { $eq: ["$readStatus", "unread"] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $sort: { "lastMessageTimestamp": -1 }
      },
      {
        $limit: 20
      }
    ]);
    
    console.log(`✅ Found ${conversations.length} conversations (sorted by most recent first)`);
    if (conversations.length > 0) {
      console.log('📊 First 3 conversations:', conversations.slice(0, 3).map(c => ({
        conversationId: c._id,
        unreadCount: c.unreadCount,
        lastMessageTimestamp: c.lastMessageTimestamp,
        lastMessageSenderId: c.lastMessageSenderId?.toString()
      })));
    }
    
    // Enrich with user information
    const enrichedConversations = await Promise.all(
      conversations.map(async (conv) => {
        const lastMessage = conv.lastMessage;
        const otherUserId = lastMessage.senderId.toString() === actualUserId.toString() 
          ? lastMessage.receiverId 
          : lastMessage.senderId;
        const otherUserType = lastMessage.senderId.toString() === actualUserId.toString()
          ? lastMessage.receiverType
          : lastMessage.senderType;
        
        let otherUser;
        if (otherUserType === 'admin') {
          otherUser = await User.findById(otherUserId).select('name email');
        } else {
          otherUser = await Member.findById(otherUserId).select('name job email');
        }
        
        // Truncate message to 50 chars for preview
        const messagePreview = lastMessage.content && lastMessage.content.length > 50 
          ? lastMessage.content.substring(0, 50) + '...'
          : lastMessage.content || '';
        
        return {
          otherUserId: otherUserId.toString(),
          otherUserName: otherUser?.name || (otherUserType === 'admin' ? 'Admin' : 'Utilisateur'),
          otherUserType: otherUserType,
          otherUserJob: otherUserType === 'membre' ? otherUser?.job : undefined,
          otherUserEmail: otherUser?.email,
          lastMessageContent: messagePreview,
          lastMessageTime: lastMessage.timestamp,
          lastMessageSenderId: lastMessage.senderId.toString(),
          lastMessageHasAttachments: lastMessage.attachments && lastMessage.attachments.length > 0,
          unreadCount: conv.unreadCount
        };
      })
    );
    
    console.log('📋 Recent conversations for user', actualUserId.toString(), ':', enrichedConversations.length);
    console.log('🔝 Top 3 conversations sent to client:', enrichedConversations.slice(0, 3).map(c => ({
      name: c.otherUserName,
      unread: c.unreadCount,
      time: c.lastMessageTime,
      senderId: c.lastMessageSenderId
    })));
    
    res.status(200).json({
      message: "Conversations récentes récupérées avec succès",
      data: enrichedConversations
    });
    
  } catch (error) {
    console.error("Erreur lors de la récupération des conversations:", error);
    res.status(500).json({ message: error.message });
  }
};

// Edit a global chat message
const editGlobalMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;
    const { id: userId, role: userType, memberId } = req.user;
    const actualUserId = userType === 'membre' ? memberId : userId;

    console.log('📝 EDIT REQUEST:', { messageId, actualUserId, userType });

    const message = await GlobalChatMessage.findById(messageId);
    if (!message) {
      console.warn('❌ Edit failed: Message not found');
      return res.status(404).json({ message: "Message non trouvé" });
    }

    // Only sender can edit
    if (message.senderId.toString() !== actualUserId.toString()) {
      console.warn('❌ Edit unauthorized:', { 
        msgSender: message.senderId, 
        reqUser: actualUserId 
      });
      return res.status(403).json({ message: "Non autorisé à modifier ce message" });
    }

    message.content = content;
    message.isEdited = true;
    const savedMessage = await message.save();

    console.log('✅ Message edited successfully');
    res.status(200).json({ message: "Message modifié", data: savedMessage });
  } catch (error) {
    console.error('💥 Edit error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Delete for me
const deleteGlobalMessageForMe = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { id: userId, role: userType, memberId } = req.user;
    const actualUserId = userType === 'membre' ? memberId : userId;

    console.log('🗑️ DELETE FOR ME REQUEST:', { messageId, actualUserId });

    await GlobalChatMessage.findByIdAndUpdate(messageId, {
      $addToSet: { deletedFor: actualUserId.toString() }
    });

    res.status(200).json({ message: "Message supprimé pour vous" });
  } catch (error) {
    console.error('💥 Delete for me error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Delete for all
const deleteGlobalMessageForAll = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { id: userId, role: userType, memberId } = req.user;
    const actualUserId = userType === 'membre' ? memberId : userId;

    console.log('🚮 DELETE FOR ALL REQUEST:', { messageId, actualUserId });

    const message = await GlobalChatMessage.findById(messageId);
    if (!message) return res.status(404).json({ message: "Message non trouvé" });

    // Only sender can delete for all
    if (message.senderId.toString() !== actualUserId.toString()) {
      console.warn('❌ Delete for all unauthorized');
      return res.status(403).json({ message: "Non autorisé" });
    }

    message.content = "Ce message a été supprimé";
    message.isDeletedForAll = true;
    message.messageType = 'text';
    message.attachments = [];
    await message.save();

    console.log('✅ Message deleted for all');
    res.status(200).json({ message: "Message supprimé pour tous" });
  } catch (error) {
    console.error('💥 Delete for all error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  sendGlobalMessage,
  getConversationMessages,
  getAvailableUsers,
  getUnreadCount,
  markMessagesAsRead,
  getRecentConversations,
  editGlobalMessage,
  deleteGlobalMessageForMe,
  deleteGlobalMessageForAll,
  uploadMiddleware: upload
};