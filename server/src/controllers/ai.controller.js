const aiService = require('../services/ai.service');
const aiRepository = require('../repositories/ai.repository');

/**
 * POST /api/ai/chat
 * User sends a message -> LLM function calling handles comparison/recommendations/search
 */
const chat = async (req, res, next) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    const { message } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in to use the AI assistant.',
      });
    }

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required',
      });
    }

    const result = await aiService.chat({ userId, message });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/history
 * Fetch previous conversation and message history
 */
const getHistory = async (req, res, next) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const conversation = await aiRepository.getOrCreateConversation(userId);
    const messages = await aiRepository.getMessages(conversation.id);

    res.status(200).json({
      success: true,
      data: {
        conversation,
        messages,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/ai/history
 * Clear current conversation messages
 */
const clearHistory = async (req, res, next) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const conversation = await aiRepository.getOrCreateConversation(userId);
    await aiRepository.clearMessages(conversation.id);

    res.status(200).json({
      success: true,
      message: 'Conversation history cleared successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  chat,
  getHistory,
  clearHistory,
};
