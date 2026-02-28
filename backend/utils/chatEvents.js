// Simple in-memory event system for chat notifications
// This will be replaced with Socket.IO in production

const subscribers = new Map();

// Subscribe to events for a specific user
const subscribe = (userId, callback) => {
  if (!subscribers.has(userId)) {
    subscribers.set(userId, []);
  }
  subscribers.get(userId).push(callback);
  
  // Return unsubscribe function
  return () => {
    const userSubscribers = subscribers.get(userId);
    if (userSubscribers) {
      const index = userSubscribers.indexOf(callback);
      if (index > -1) {
        userSubscribers.splice(index, 1);
      }
    }
  };
};

// Unsubscribe a specific callback
const unsubscribe = (userId, callback) => {
  if (!subscribers.has(userId)) {
    return;
  }
  
  const userSubscribers = subscribers.get(userId);
  if (userSubscribers) {
    const index = userSubscribers.indexOf(callback);
    if (index > -1) {
      userSubscribers.splice(index, 1);
    }
    
    // Clean up empty subscriber lists
    if (userSubscribers.length === 0) {
      subscribers.delete(userId);
    }
  }
};

// Publish event to all subscribers of a user
const publish = (userId, eventData) => {
  const userSubscribers = subscribers.get(userId);
  if (userSubscribers) {
    userSubscribers.forEach((callback, index) => {
      try {
        // Check if this is an SSE response object (has write method)
        if (typeof callback.write === 'function') {
          // Check if response is still writable and not destroyed
          if (!callback.destroyed && !callback.writableEnded) {
            // Send as Server-Sent Event format
            const data = `data: ${JSON.stringify(eventData)}\n\n`;
            callback.write(data);
          } else {
            // Remove dead response from subscribers
            userSubscribers.splice(index, 1);
          }
        } else if (typeof callback === 'function') {
          // Regular callback function
          callback(eventData);
        }
      } catch (error) {
        console.error('Error in event callback:', error.message);
        // Remove failed callback
        userSubscribers.splice(index, 1);
      }
    });
    
    // Clean up empty subscriber lists
    if (userSubscribers.length === 0) {
      subscribers.delete(userId);
    }
  }
};

// Broadcast to all subscribers (for global events)
const broadcast = (eventData) => {
  subscribers.forEach((callbacks, userId) => {
    callbacks.forEach((callback, index) => {
      try {
        // Check if this is an SSE response object
        if (typeof callback.write === 'function') {
          if (!callback.destroyed && !callback.writableEnded) {
            callback.write(`data: ${JSON.stringify(eventData)}\n\n`);
          } else {
            // Remove dead response
            callbacks.splice(index, 1);
          }
        } else if (typeof callback === 'function') {
          callback(eventData);
        }
      } catch (error) {
        console.error('Error in broadcast callback:', error.message);
        callbacks.splice(index, 1);
      }
    });
  });
};

module.exports = {
  subscribe,
  unsubscribe,
  publish,
  broadcast
};