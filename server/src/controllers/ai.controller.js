const OpenAI = require('openai');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const ChatHistory = require('../models/ChatHistory');
const { v4: uuidv4 } = require('uuid');

// Initialize OpenAI (gracefully handle missing key)
let openai = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
  openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

// Build system prompt with event context
const buildSystemPrompt = async (userId) => {
  const upcomingEvents = await Event.find({
    status: 'published',
    date: { $gte: new Date() }
  })
    .select('title category date time location price isFree description tags')
    .sort({ date: 1 })
    .limit(20);

  let userContext = '';
  if (userId) {
    const registrations = await Registration.find({ user: userId, status: 'confirmed' })
      .populate('event', 'title date category')
      .limit(10);
    if (registrations.length > 0) {
      userContext = `\nUser's registered events: ${registrations.map(r => r.event?.title).join(', ')}`;
    }
  }

  const eventsContext = upcomingEvents.map(e =>
    `- ${e.title} (${e.category}) on ${new Date(e.date).toLocaleDateString()} at ${e.time}, ${e.location?.city}, ${e.isFree ? 'FREE' : `₹${e.price}`}`
  ).join('\n');

  return `You are Evento AI Assistant, a smart and friendly event management assistant for the Evento AI platform.

Your capabilities:
- Help users discover and learn about events
- Guide users through event registration
- Recommend events based on interests
- Answer questions about event details, schedules, and locations
- Provide information about the platform

Current upcoming events on the platform:
${eventsContext}
${userContext}

Guidelines:
- Be concise, helpful, and enthusiastic about events
- When recommending events, mention specific event names from the list above
- For registration help, guide users to click the "Register" button on the event page
- If asked about events not in the list, acknowledge you don't have that info
- Keep responses under 150 words unless detailed info is needed
- Use emojis occasionally to be friendly 🎉
- Always be encouraging about attending events`;
};

// @desc    Chat with AI assistant
// @route   POST /api/ai/chat
// @access  Private
const chat = async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    const userId = req.user?._id;
    const currentSessionId = sessionId || uuidv4();

    // Get or create chat history
    let chatHistory = await ChatHistory.findOne({ user: userId, sessionId: currentSessionId });
    if (!chatHistory) {
      chatHistory = await ChatHistory.create({
        user: userId,
        sessionId: currentSessionId,
        messages: []
      });
    }

    // Add user message to history
    chatHistory.messages.push({ role: 'user', content: message });

    let reply = '';

    if (openai) {
      // Use OpenAI API
      const systemPrompt = await buildSystemPrompt(userId);
      const recentMessages = chatHistory.messages.slice(-10).map(m => ({
        role: m.role,
        content: m.content
      }));

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          ...recentMessages
        ],
        max_tokens: 300,
        temperature: 0.7
      });

      reply = completion.choices[0].message.content;
    } else {
      // Fallback intelligent responses without OpenAI
      reply = await generateFallbackResponse(message, userId);
    }

    // Add assistant reply to history
    chatHistory.messages.push({ role: 'assistant', content: reply });
    await chatHistory.save();

    res.json({
      success: true,
      reply,
      sessionId: currentSessionId
    });
  } catch (error) {
    console.error('AI Chat error:', error.message);
    res.status(500).json({
      success: false,
      message: 'AI assistant is temporarily unavailable',
      reply: "I'm having trouble connecting right now. Please try again in a moment! 🔄"
    });
  }
};

// Fallback response generator (no OpenAI needed)
const generateFallbackResponse = async (message, userId) => {
  const lowerMsg = message.toLowerCase();

  // Fetch events for context
  const events = await Event.find({ status: 'published', date: { $gte: new Date() } })
    .sort({ date: 1 })
    .limit(10);

  if (lowerMsg.includes('free') || lowerMsg.includes('no cost')) {
    const freeEvents = events.filter(e => e.isFree);
    if (freeEvents.length > 0) {
      return `🎉 Here are some FREE upcoming events:\n${freeEvents.slice(0, 3).map(e => `• ${e.title} - ${new Date(e.date).toLocaleDateString()}`).join('\n')}\n\nClick on any event to register for free!`;
    }
    return "I don't see any free events right now, but check back soon! New events are added regularly. 🎪";
  }

  if (lowerMsg.includes('coding') || lowerMsg.includes('tech') || lowerMsg.includes('programming')) {
    const techEvents = events.filter(e => e.category === 'Technology' || e.tags?.some(t => t.toLowerCase().includes('tech')));
    if (techEvents.length > 0) {
      return `💻 Tech events you might love:\n${techEvents.slice(0, 3).map(e => `• ${e.title} - ${new Date(e.date).toLocaleDateString()}`).join('\n')}\n\nHead to the Events page to explore more!`;
    }
    return "No tech events right now, but keep an eye out! 💻 Check the Technology category on the Events page.";
  }

  if (lowerMsg.includes('register') || lowerMsg.includes('sign up') || lowerMsg.includes('book')) {
    return "To register for an event:\n1. Browse events on the Events page 🎪\n2. Click on an event you like\n3. Hit the 'Register Now' button\n4. You'll get a confirmation with your QR ticket!\n\nNeed help finding a specific event?";
  }

  if (lowerMsg.includes('my event') || lowerMsg.includes('registered') || lowerMsg.includes('my ticket')) {
    return "You can view all your registered events in your Dashboard! 📋\nGo to Dashboard → My Events to see:\n• Upcoming events\n• Your QR tickets\n• Event details\n\nWould you like me to recommend more events?";
  }

  if (lowerMsg.includes('recommend') || lowerMsg.includes('suggest')) {
    if (events.length > 0) {
      const picks = events.slice(0, 3);
      return `✨ Here are my top picks for you:\n${picks.map(e => `• ${e.title} (${e.category}) - ${new Date(e.date).toLocaleDateString()}`).join('\n')}\n\nWant recommendations for a specific category?`;
    }
    return "Check out our Events page for the latest events! I'd love to help you find something perfect. 🎯";
  }

  if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
    return "Hello! 👋 I'm Evento AI, your smart event assistant!\n\nI can help you:\n• 🔍 Find events\n• 📝 Guide you through registration\n• 🎯 Recommend events based on your interests\n• ❓ Answer any event questions\n\nWhat would you like to explore today?";
  }

  if (lowerMsg.includes('upcoming') || lowerMsg.includes('next') || lowerMsg.includes('soon')) {
    if (events.length > 0) {
      return `📅 Upcoming events:\n${events.slice(0, 4).map(e => `• ${e.title} - ${new Date(e.date).toLocaleDateString()} at ${e.time}`).join('\n')}\n\nVisit the Events page to see all events!`;
    }
    return "No upcoming events at the moment. Check back soon! 🔔";
  }

  // Default response
  return `I'm here to help you discover amazing events! 🎉\n\nYou can ask me:\n• "Show me free events"\n• "Find tech events"\n• "How do I register?"\n• "Recommend events for me"\n\nWhat are you interested in?`;
};

// @desc    Get AI event recommendations
// @route   GET /api/ai/recommendations
// @access  Private
const getRecommendations = async (req, res) => {
  try {
    const user = req.user;
    const interests = user.interests || [];

    let query = { status: 'published', date: { $gte: new Date() } };

    // Filter by interests if available
    if (interests.length > 0) {
      query.$or = [
        { category: { $in: interests } },
        { tags: { $in: interests.map(i => new RegExp(i, 'i')) } }
      ];
    }

    const events = await Event.find(query)
      .populate('organizer', 'name avatar')
      .sort({ featured: -1, date: 1 })
      .limit(6);

    // If no interest-based results, return featured events
    if (events.length === 0) {
      const featured = await Event.find({ status: 'published', date: { $gte: new Date() } })
        .populate('organizer', 'name avatar')
        .sort({ views: -1, date: 1 })
        .limit(6);
      return res.json({ success: true, events: featured, reason: 'Popular events' });
    }

    res.json({ success: true, events, reason: interests.length > 0 ? 'Based on your interests' : 'Trending events' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get chat history
// @route   GET /api/ai/history
// @access  Private
const getChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.query;
    const query = { user: req.user._id };
    if (sessionId) query.sessionId = sessionId;

    const history = await ChatHistory.findOne(query).sort({ updatedAt: -1 });
    res.json({ success: true, history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Clear chat history
// @route   DELETE /api/ai/history
// @access  Private
const clearChatHistory = async (req, res) => {
  try {
    await ChatHistory.deleteMany({ user: req.user._id });
    res.json({ success: true, message: 'Chat history cleared' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { chat, getRecommendations, getChatHistory, clearChatHistory };
