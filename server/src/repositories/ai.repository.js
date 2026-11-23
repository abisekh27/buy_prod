const prisma = require('../config/prisma');

/**
 * Get or create an active AI conversation for a user
 */
const getOrCreateConversation = async (userId, title = 'Shopping Assistant') => {
  const parsedUserId = Number(userId);
  if (!parsedUserId || isNaN(parsedUserId)) {
    throw new Error('Valid userId is required to get or create conversation');
  }

  let conversation = await prisma.ai_conversations.findFirst({
    where: { user_id: parsedUserId },
    orderBy: { created_at: 'desc' },
  });

  if (!conversation) {
    conversation = await prisma.ai_conversations.create({
      data: {
        user_id: parsedUserId,
        title,
      },
    });
  }

  return conversation;
};

/**
 * Get messages for a conversation
 */
const getMessages = async (conversationId) => {
  return prisma.ai_messages.findMany({
    where: { conversation_id: Number(conversationId) },
    orderBy: { created_at: 'asc' },
  });
};

/**
 * Save a message (user or assistant)
 */
const saveMessage = async ({ conversationId, role, content, type = 'text', metadata = null }) => {
  return prisma.ai_messages.create({
    data: {
      conversation_id: Number(conversationId),
      role,
      content,
      type,
      metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : null,
    },
  });
};

/**
 * Clear all messages for a conversation
 */
const clearMessages = async (conversationId) => {
  return prisma.ai_messages.deleteMany({
    where: { conversation_id: Number(conversationId) },
  });
};

module.exports = {
  getOrCreateConversation,
  getMessages,
  saveMessage,
  clearMessages,
};
