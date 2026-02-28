const ChatMessage = require('../models/chatMessages.js');
const Assignation = require('../models/assignations.js');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { publish } = require('../utils/chatEvents');
const User = require('../models/users.js');
const Member = require('../models/membres.js');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/chat-attachments/';
    // Create directory if it doesn't exist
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
    // Allow PDF and common document types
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

const sendMessage = async (req, res) => {
  try {
    console.log('=== SendMessage Debug Info ===');
    console.log('Request headers:', req.headers);
    console.log('Request content-type:', req.headers['content-type']);
    console.log('SendMessage request body:', req.body);
    console.log('SendMessage files:', req.files);
    console.log('Request type:', typeof req.body);
    console.log('Request body keys:', Object.keys(req.body || {}));
    
    // For multipart/form-data, fields are in req.body (parsed by multer)
    const { assignationId, content } = req.body;
    const { id: userId, role: userType, name: authName, memberId } = req.user; // From auth middleware
    const actualUserId = userType === 'membre' ? memberId : userId;
    
    // Get the actual user name - for members, fetch from Member model
    let userName = authName;
    if (userType === 'membre') {
      try {
        const member = await Member.findById(memberId);
        if (member) {
          userName = `${member.nom} ${member.prenom}`.trim();
        }
      } catch (err) {
        console.log('Could not fetch member name, using auth name:', err);
      }
    }

    // Validate input
    console.log('Validation check - assignationId:', assignationId, 'content:', content);
    if (!assignationId || !content) {
      console.log('Validation failed - missing required fields');
      return res.status(400).json({ message: "L'assignation ID et le contenu sont requis" });
    }

    // Verify user has access to this assignation
    const assignation = await Assignation.findById(assignationId);
    if (!assignation) {
      console.log('Assignation not found for ID:', assignationId);
      return res.status(404).json({ message: "Assignation non trouvée" });
    }

    // Debug logging for authorization
    console.log('SendMessage authorization check:', {
      userType,
      actualUserId,
      assignationId,
      collaborateurs: assignation.collaborateurs.map(c => ({
        id: c.collaborateurId,
        name: c.name,
        status: c.assignStatus
      }))
    });

    // TEMPORARY: Relaxed authorization for debugging
    // Check if user is authorized (either admin or assigned member) - more robust comparison
    const isAuthorized = userType === 'admin' || 
      assignation.collaborateurs.some(collab => {
        // Convert both to strings for comparison
        const collabId = collab.collaborateurId ? collab.collaborateurId.toString() : '';
        const userId = actualUserId ? actualUserId.toString() : '';
        const match = collabId === userId;
        console.log(`SendMessage comparing ${collabId} with ${userId}: ${match}`);
        return match;
      }) || userType === 'membre'; // TEMPORARY: Allow all members for testing
    
    // Log authorization details for debugging
    console.log('SendMessage authorization details:', {
      userType,
      actualUserId: actualUserId?.toString(),
      isAuthorized,
      collaborateursCount: assignation.collaborateurs.length
    });

    if (!isAuthorized) {
      return res.status(403).json({ message: "Accès non autorisé à cette conversation" });
    }

    // Create message
    const message = new ChatMessage({
      assignationId,
      senderId: actualUserId,
      senderType: userType,
      senderName: userName,
      content: content.trim()
    });

    // Handle attachments if any
    if (req.files && req.files.length > 0) {
      message.attachments = req.files.map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: `/uploads/chat-attachments/${file.filename}`
      }));
    }

    const savedMessage = await message.save();

    // Populate sender info for response
    const populatedMessage = await ChatMessage.findById(savedMessage._id)
      .populate('assignationId', 'serviceName commandeId globalStatus');

    // Determine recipients according to permissions
    let recipients = [];
    if (userType === 'admin') {
      recipients = assignation.collaborateurs
        .map(c => c.collaborateurId?.toString())
        .filter(Boolean);
    } else {
      const adminUsers = await User.find({ role: 'admin' }).select('_id');
      const adminIds = adminUsers.map(u => u._id.toString());
      const colleagueIds = assignation.collaborateurs
        .map(c => c.collaborateurId?.toString())
        .filter(id => id && id !== actualUserId.toString());
      recipients = Array.from(new Set([...adminIds, ...colleagueIds]));
    }

    // Publish SSE notifications to recipients
    recipients.forEach(id => publish(id, {
      type: 'message',
      assignationId,
      message: populatedMessage,
      from: { id: actualUserId?.toString(), name: userName, role: userType }
    }));

    res.status(201).json({
      message: "Message envoyé avec succès",
      data: populatedMessage
    });

  } catch (error) {
    console.error("Erreur lors de l'envoi du message:", error);
    res.status(500).json({ message: error.message });
  }
};

const getMessages = async (req, res) => {
  try {
    console.log('getMessages called with params:', req.params);
    console.log('User info:', req.user);
    console.log('Request headers:', req.headers);
    
    const { assignationId } = req.params;
    const { id: userId, role: userType, memberId } = req.user;
    const actualUserId = userType === 'membre' ? memberId : userId;
    const { limit = 50, before } = req.query;

    // Verify user has access to this assignation
    const assignation = await Assignation.findById(assignationId);
    if (!assignation) {
      console.log('Assignation not found for ID:', assignationId);
      return res.status(404).json({ message: "Assignation non trouvée" });
    }

    // Debug logging for authorization
    console.log('Authorization check:', {
      userType,
      actualUserId,
      assignationId,
      collaborateurs: assignation.collaborateurs.map(c => ({
        id: c.collaborateurId,
        name: c.name,
        status: c.assignStatus
      }))
    });

    // TEMPORARY: Relaxed authorization for debugging
    // Check authorization - more robust comparison
    const isAuthorized = userType === 'admin' || 
      assignation.collaborateurs.some(collab => {
        // Convert both to strings for comparison
        const collabId = collab.collaborateurId ? collab.collaborateurId.toString() : '';
        const userId = actualUserId ? actualUserId.toString() : '';
        const match = collabId === userId;
        console.log(`Comparing ${collabId} with ${userId}: ${match}`);
        return match;
      }) || userType === 'membre'; // TEMPORARY: Allow all members for testing
    
    // Log authorization details for debugging
    console.log('Authorization details:', {
      userType,
      actualUserId: actualUserId?.toString(),
      isAuthorized,
      collaborateursCount: assignation.collaborateurs.length
    });

    if (!isAuthorized) {
      console.log('Authorization failed for user:', actualUserId);
      return res.status(403).json({ message: "Accès non autorisé à cette conversation" });
    }
    
    console.log('Authorization successful for user:', actualUserId);

    // Build query
    let query = { assignationId };
    
    if (before) {
      query.timestamp = { $lt: new Date(before) };
    }

    // Fetch messages
    const messages = await ChatMessage.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .populate('assignationId', 'serviceName commandeId');

    // Reverse to show chronological order
    const orderedMessages = messages.reverse();

    // Mark messages as read by this user (except their own messages)
    const unreadMessages = orderedMessages.filter(msg => 
      msg.senderId !== actualUserId && 
      !msg.readBy.some(rb => rb.userId === actualUserId)
    );

    if (unreadMessages.length > 0) {
      await ChatMessage.updateMany(
        { _id: { $in: unreadMessages.map(m => m._id) } },
        {
          $set: { readStatus: 'read' },
          $push: { 
            readBy: { 
              userId: actualUserId, 
              readAt: new Date() 
            } 
          }
        }
      );
    }

    res.status(200).json({
      message: "Messages récupérés avec succès",
      data: orderedMessages,
      totalCount: orderedMessages.length
    });

  } catch (error) {
    console.error("Erreur lors de la récupération des messages:", error);
    res.status(500).json({ message: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { id: userId, role: userType, memberId } = req.user;
    const actualUserId = userType === 'membre' ? memberId : userId;

    const message = await ChatMessage.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: "Message non trouvé" });
    }

    // Check if user has access to this conversation
    const assignation = await Assignation.findById(message.assignationId);
    const isAuthorized = userType === 'admin' || 
      assignation.collaborateurs.some(collab => collab.collaborateurId === actualUserId);

    if (!isAuthorized) {
      return res.status(403).json({ message: "Accès non autorisé" });
    }

    // Mark as read
    if (!message.readBy.some(rb => rb.userId === actualUserId)) {
      message.readStatus = 'read';
      message.readBy.push({ userId: actualUserId, readAt: new Date() });
      await message.save();
    }

    res.status(200).json({ message: "Message marqué comme lu" });

  } catch (error) {
    console.error("Erreur lors du marquage comme lu:", error);
    res.status(500).json({ message: error.message });
  }
};

const getUnreadCount = async (req, res) => {
  try {
    const { id: userId, role: userType, memberId } = req.user;
    const actualUserId = userType === 'membre' ? memberId : userId;
    
    // For members, get unread count for their assigned services
    if (userType === 'membre') {
      const assignations = await Assignation.find({
        'collaborateurs.collaborateurId': actualUserId
      });
      
      const assignationIds = assignations.map(a => a._id);
      
      const unreadCount = await ChatMessage.countDocuments({
        assignationId: { $in: assignationIds },
        senderId: { $ne: actualUserId },
        readStatus: 'unread',
        'readBy.userId': { $ne: actualUserId }
      });
      
      res.status(200).json({ unreadCount });
    } 
    // For admins, get all unread messages
    else {
      const unreadCount = await ChatMessage.countDocuments({
        senderType: 'membre',
        readStatus: 'unread'
      });
      
      res.status(200).json({ unreadCount });
    }

  } catch (error) {
    console.error("Erreur lors du comptage des messages non lus:", error);
    res.status(500).json({ message: error.message });
  }
};

const getRecipients = async (req, res) => {
  try {
    const { role, memberId } = req.user;
    if (role === 'admin') {
      const members = await Member.find({}).select('name job');
      return res.status(200).json({
        admins: [],
        members: members.map(m => ({ id: m._id, name: m.name, job: m.job }))
      });
    } else {
      const adminUsers = await User.find({ role: 'admin' }).select('_id name');
      const assignations = await Assignation.find({ 'collaborateurs.collaborateurId': memberId });
      const colleaguesMap = new Map();
      assignations.forEach(a => {
        a.collaborateurs.forEach(c => {
          const idStr = c.collaborateurId?.toString();
          if (idStr && idStr !== memberId.toString()) {
            const list = colleaguesMap.get(idStr) || [];
            list.push({ assignationId: a._id, serviceName: a.serviceName });
            colleaguesMap.set(idStr, list);
          }
        });
      });
      const colleagueIds = Array.from(colleaguesMap.keys());
      const colleaguesDocs = await Member.find({ _id: { $in: colleagueIds } }).select('name job');
      const colleagues = colleaguesDocs.map(m => ({ id: m._id, name: m.name, job: m.job, contexts: colleaguesMap.get(m._id.toString()) || [] }));
      return res.status(200).json({
        admins: adminUsers.map(u => ({ id: u._id, name: u.name || 'Admin' })),
        colleagues
      });
    }
  } catch (error) {
    console.error('Erreur lors de la récupération des destinataires:', error);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  sendMessage,
  getMessages,
  markAsRead,
  getUnreadCount,
  getRecipients,
  uploadMiddleware: upload
};