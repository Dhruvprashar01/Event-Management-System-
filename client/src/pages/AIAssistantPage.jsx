import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSend, FiMic, FiMicOff, FiTrash2, FiVolume2, FiVolumeX, FiZap } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { v4 as uuidv4 } from 'uuid';

const SUGGESTIONS = [
  { icon: '🔍', text: 'Show me upcoming tech events' },
  { icon: '🆓', text: 'What free events are available?' },
  { icon: '📝', text: 'How do I register for an event?' },
  { icon: '🎯', text: 'Recommend events based on my interests' },
  { icon: '📅', text: 'Show my registered events' },
  { icon: '🎵', text: 'Find music events this month' },
];

const MessageBubble = ({ message }) => {
  const isUser = message.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      {!isUser && (
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mr-3 flex-shrink-0 mt-1 shadow-lg shadow-indigo-500/20">
          <HiSparkles className="text-white text-sm" />
        </div>
      )}
      <div className={`max-w-[75%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div
          className={`px-5 py-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-tr-sm shadow-lg shadow-indigo-500/20'
              : 'bg-white/10 text-gray-200 rounded-tl-sm border border-white/10'
          }`}
        >
          {message.content}
        </div>
        <span className="text-xs text-gray-600 mt-1 px-1">
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      {isUser && (
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center ml-3 flex-shrink-0 mt-1">
          <span className="text-white text-xs font-bold">You</span>
        </div>
      )}
    </motion.div>
  );
};

const TypingIndicator = () => (
  <div className="flex justify-start mb-4">
    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mr-3 flex-shrink-0">
      <HiSparkles className="text-white text-sm" />
    </div>
    <div className="bg-white/10 border border-white/10 rounded-2xl rounded-tl-sm px-5 py-3.5">
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
            className="w-2 h-2 rounded-full bg-indigo-400"
          />
        ))}
      </div>
    </div>
  </div>
);

const AIAssistantPage = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hello ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm Evento AI, your intelligent event assistant.\n\nI can help you:\n🔍 Discover events tailored to your interests\n📝 Guide you through event registration\n🎯 Recommend events based on your preferences\n❓ Answer any questions about events\n🎤 Accept voice commands\n\nWhat would you like to explore today?`,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [sessionId] = useState(() => uuidv4());
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognition.onresult = (e) => {
        setInput(e.results[0][0].transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    }
  }, []);

  const speak = useCallback((text) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.replace(/[🎉🔍📝🎯📅🎵🆓✨💻🎪]/g, ''));
    utterance.rate = 0.9;
    utterance.pitch = 1;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => v.name.includes('Google') || v.name.includes('Samantha'));
    if (preferred) utterance.voice = preferred;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [voiceEnabled]);

  const sendMessage = async (text = input) => {
    const msg = text.trim();
    if (!msg || isLoading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg, timestamp: new Date() }]);
    setIsLoading(true);
    try {
      const { data } = await api.post('/ai/chat', { message: msg, sessionId });
      const reply = { role: 'assistant', content: data.reply, timestamp: new Date() };
      setMessages(prev => [...prev, reply]);
      speak(data.reply);
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please try again! 🔄",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition not supported. Please use Chrome browser.');
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: "Chat cleared! How can I help you today? 🎉",
      timestamp: new Date()
    }]);
  };

  return (
    <div className="min-h-screen pt-20 pb-6 flex flex-col">
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 flex-1 flex flex-col">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-6 mb-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-xl shadow-indigo-500/30">
                <HiSparkles className="text-white text-2xl" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-gray-950" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white">Evento AI Assistant</h1>
              <p className="text-sm text-green-400">
                {isListening ? '🎤 Listening...' : isSpeaking ? '🔊 Speaking...' : '● Online & Ready'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setVoiceEnabled(!voiceEnabled); if (isSpeaking) window.speechSynthesis?.cancel(); }}
              className={`p-2.5 rounded-xl transition-all ${voiceEnabled ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-white/5 text-gray-500 border border-white/10'}`}
              title={voiceEnabled ? 'Disable voice' : 'Enable voice responses'}
            >
              {voiceEnabled ? <FiVolume2 /> : <FiVolumeX />}
            </button>
            <button onClick={clearChat} className="p-2.5 rounded-xl bg-white/5 text-gray-500 hover:text-white border border-white/10 transition-colors" title="Clear chat">
              <FiTrash2 />
            </button>
          </div>
        </motion.div>

        {/* Chat Area */}
        <div
          className="flex-1 glass rounded-3xl p-6 overflow-y-auto custom-scrollbar mb-4"
          style={{ minHeight: '400px', maxHeight: 'calc(100vh - 380px)' }}
        >
          {messages.map((msg, i) => <MessageBubble key={i} message={msg} />)}
          {isLoading && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-2 px-1">Quick commands:</p>
          <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-1">
            {SUGGESTIONS.map(s => (
              <button
                key={s.text}
                onClick={() => sendMessage(s.text)}
                className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl glass hover:bg-indigo-500/20 hover:border-indigo-500/30 border border-white/10 text-gray-400 hover:text-indigo-300 text-sm transition-all duration-200 whitespace-nowrap"
              >
                <span>{s.icon}</span>
                <span>{s.text}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="glass rounded-2xl p-3 flex items-end gap-3">
          <div className="flex-1">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder={isListening ? 'Listening... speak now' : 'Ask me anything about events...'}
              rows={1}
              className="w-full bg-transparent text-white text-sm placeholder-gray-600 focus:outline-none resize-none custom-scrollbar"
              style={{ maxHeight: '120px' }}
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
              }}
            />
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={toggleListening}
              className={`p-3 rounded-xl transition-all duration-200 ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/30'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10'
              }`}
              title={isListening ? 'Stop listening' : 'Voice input (Chrome only)'}
            >
              {isListening ? <FiMicOff /> : <FiMic />}
            </button>
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isLoading}
              className="p-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-indigo-500/20"
            >
              <FiSend />
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-gray-600 mt-3">
          Powered by Evento AI • Voice commands supported in Chrome
        </p>
      </div>
    </div>
  );
};

export default AIAssistantPage;
