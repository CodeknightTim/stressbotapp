import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, MessageSquare, Search, BookOpen, Settings, LogOut, Send, Mic, Paperclip, Plus, Menu, X, Moon, Sun, Monitor, Trash2, Download, Share, HelpCircle, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../context/ThemeContext';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

interface Chat {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  messages: Message[];
}

export default function HomePage() {
  const [currentChat, setCurrentChat] = useState<string | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [showStressLibrary, setShowStressLibrary] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chats, currentChat]);

  const createNewChat = () => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: 'New Conversation',
      lastMessage: 'Ready when you are.',
      timestamp: new Date(),
      messages: [
        {
          id: '1',
          type: 'bot',
          content: 'Hello! I\'m StressBot, your AI companion for stress management. What\'s on your mind today?',
          timestamp: new Date()
        }
      ]
    };
    setChats(prev => [newChat, ...prev]);
    setCurrentChat(newChat.id);
  };

  const deleteChat = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setChats(prev => prev.filter(chat => chat.id !== chatId));
    if (currentChat === chatId) {
      setCurrentChat(null);
    }
  };


  const sendMessage = async () => {
    if (!message.trim() || !currentChat) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    // Update current chat with user message
    setChats(prev => prev.map(chat =>
      chat.id === currentChat
        ? {
          ...chat,
          messages: [...chat.messages, userMessage],
          lastMessage: message,
          timestamp: new Date()
        }
        : chat
    ));

    setMessage('');
    setIsTyping(true);

    // Simulate bot response
    setTimeout(() => {
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: getBotResponse(message),
        timestamp: new Date()
      };

      setChats(prev => prev.map(chat =>
        chat.id === currentChat
          ? {
            ...chat,
            messages: [...chat.messages, botMessage],
            lastMessage: botMessage.content,
            timestamp: new Date()
          }
          : chat
      ));
      setIsTyping(false);
    }, 1500);
  };

  const getBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('anxious') || lowerMessage.includes('anxiety')) {
      return "I hear that you're feeling anxious. Anxiety is very common and manageable. Try this quick grounding technique: Name 5 things you can see, 4 things you can touch, 3 things you can hear, 2 things you can smell, and 1 thing you can taste. This can help bring you back to the present moment.";
    } else if (lowerMessage.includes('work') || lowerMessage.includes('job')) {
      return "Work-related stress is very common. Let's break this down - what specific aspect of work is causing you the most stress right now? Is it deadlines, workload, relationships with colleagues, or something else?";
    } else if (lowerMessage.includes('sleep') || lowerMessage.includes('tired')) {
      return "Sleep and stress are closely connected. Poor sleep can increase stress, and stress can make it harder to sleep. Try establishing a wind-down routine 1 hour before bed: dim lights, avoid screens, and try some gentle stretching or reading.";
    } else if (lowerMessage.includes('overwhelmed')) {
      return "Feeling overwhelmed is a sign that you're taking on a lot. Let's try to break things down into smaller, manageable pieces. What's the most urgent thing on your mind right now? We can tackle that first.";
    } else if (lowerMessage.includes('breathing') || lowerMessage.includes('breathe')) {
      return "Great choice! Breathing exercises are one of the most effective immediate stress relief tools. Try the 4-7-8 technique: Inhale for 4 counts, hold for 7 counts, exhale for 8 counts. Repeat 3-4 times.";
    } else {
      const responses = [
        "I understand you're dealing with stress. Let's work through this together. Can you tell me more about what's specifically causing you stress right now?",
        "That sounds challenging. Here's a quick technique you can try: Take 5 deep breaths, inhaling for 4 counts and exhaling for 6 counts. How are you feeling now?",
        "It's completely normal to feel overwhelmed sometimes. You're taking a positive step by reaching out. What usually helps you feel more grounded?",
        "Thank you for sharing that with me. Let's focus on what you can control in this situation. What's one small action you could take today that might help?",
        "Stress affects everyone differently. Have you tried progressive muscle relaxation? I can guide you through a quick exercise if you'd like?",
        "Remember, it's okay to not have all the answers right now. What matters is that you're being mindful of your stress and actively working to manage it."
      ];
      return responses[Math.floor(Math.random() * responses.length)];
    }
  };

  const getCurrentChat = () => {
    return chats.find(chat => chat.id === currentChat);
  };

  const filteredChats = chats.filter(chat =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // Simulate voice recording
    if (!isRecording) {
      setTimeout(() => {
        setIsRecording(false);
        setMessage(prev => prev + "I'm feeling stressed about work today.");
      }, 3000);
    }
  };

  // Initialize with a default chat if none exists
  useEffect(() => {
    if (chats.length === 0) {
      createNewChat();
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col"
          >
            {/* Sidebar Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xl font-bold text-gray-800 dark:text-white">StressBot</span>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <motion.button
                onClick={createNewChat}
                className="w-full mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl font-medium flex items-center justify-center space-x-2 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Plus className="w-4 h-4" />
                <span>New Session</span>
              </motion.button>
            </div>

            {/* Search */}
            <div className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto px-2">
              {filteredChats.map((chat) => (
                <motion.div
                  key={chat.id}
                  className={`group relative w-full text-left p-3 rounded-lg mb-2 transition-colors ${currentChat === chat.id
                      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div
                    className="flex items-start space-x-3 cursor-pointer"
                    onClick={() => setCurrentChat(chat.id)}
                  >
                    <MessageSquare className="w-4 h-4 mt-0.5 text-gray-400" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {chat.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {chat.lastMessage}
                      </p>
                    </div>
                  </div>
                  <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => deleteChat(chat.id, e)}
                      className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded text-red-500 hover:text-red-600"
                      title="Delete chat"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Sidebar Footer */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setShowStressLibrary(true)}
                className="w-full flex items-center space-x-2 p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors mb-2"
              >
                <BookOpen className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-700 dark:text-gray-300">Stress Library</span>
              </button>

              {/* Theme Toggle */}
              <div className="flex items-center space-x-1 p-2 bg-gray-100 dark:bg-gray-700 rounded-lg mb-3">
                <button
                  onClick={() => setTheme('light')}
                  className={`p-2 rounded-md transition-colors ${theme === 'light' ? 'bg-white dark:bg-gray-600 text-blue-500' : 'text-gray-500'
                    }`}
                  title="Light"
                >
                  <Sun size={14} />
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  className={`p-2 rounded-md transition-colors ${theme === 'dark' ? 'bg-white dark:bg-gray-600 text-blue-500' : 'text-gray-500'
                    }`}
                  title="Dark"
                >
                  <Moon size={14} />
                </button>
                <button
                  onClick={() => setTheme('auto')}
                  className={`p-2 rounded-md transition-colors ${theme === 'auto' ? 'bg-white dark:bg-gray-600 text-blue-500' : 'text-gray-500'
                    }`}
                  title="Auto"
                >
                  <Monitor size={14} />
                </button>
              </div>

              {/* User Profile */}
              <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-white">
                    {user?.nickname?.[0]?.toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {user?.nickname}
                  </p>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => setShowSettings(true)}
                    className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
                    title="Sign Out"
                  >
                    <User className="w-4 h-4 text-gray-500" />
                  </button>
                  <button
                    onClick={logout}
                    className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {!sidebarOpen && (
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <Menu className="w-5 h-5 text-gray-500" />
                </button>
              )}
              <div>
                <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                  StressBot Assistant
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Your personal stress management companion
                </p>
              </div>
            </div>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <Settings className="w-5 h-5 text-gray-500" />
              </button>
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!currentChat ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Welcome to StressBot
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Ready when you are.
                </p>
                <button
                  onClick={createNewChat}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-xl font-medium hover:scale-105 transition-transform"
                >
                  Start New Conversation
                </button>
              </div>
            </div>
          ) : (
            <>
              {getCurrentChat()?.messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-start space-x-3 max-w-xs lg:max-w-md xl:max-w-lg ${msg.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                    }`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.type === 'user'
                        ? 'bg-gradient-to-br from-green-400 to-blue-500'
                        : 'bg-gradient-to-br from-blue-500 to-purple-500'
                      }`}>
                      {msg.type === 'user' ? (
                        <span className="text-sm font-medium text-white">
                          {user?.nickname?.[0]?.toUpperCase()}
                        </span>
                      ) : (
                        <Brain className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <div className={`p-4 rounded-2xl ${msg.type === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700'
                      }`}>
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                      <p className={`text-xs mt-2 ${msg.type === 'user' ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                        }`}>
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}

              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start space-x-3"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                    <Brain className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-200 dark:border-gray-700">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Message Input */}
        {currentChat && (
          <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-end space-x-4">
                <div className="flex-1 relative">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Share what's stressing you..."
                    rows={1}
                    className="w-full px-4 py-3 pr-20 bg-gray-100 dark:bg-gray-700 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    style={{ maxHeight: '120px' }}
                  />
                  <div className="absolute right-3 top-3 flex items-center space-x-2">
                    <button className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors">
                      <Paperclip className="w-4 h-4 text-gray-400" />
                    </button>
                    <button
                      onClick={toggleRecording}
                      className={`p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors ${isRecording ? 'text-red-500 animate-pulse' : 'text-gray-400'
                        }`}
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <motion.button
                  onClick={sendMessage}
                  disabled={!message.trim() || isTyping}
                  className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 text-white p-3 rounded-2xl transition-colors disabled:cursor-not-allowed"
                  whileHover={{ scale: message.trim() ? 1.05 : 1 }}
                  whileTap={{ scale: message.trim() ? 0.95 : 1 }}
                >
                  <Send className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Settings Modal */}
      {showSettings && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowSettings(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Settings</h2>
              <button
                onClick={() => setShowSettings(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white mb-3">Profile</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Nickname</label>
                    <input
                      type="text"
                      value={user?.nickname || ''}
                      className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm"
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Email</label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm"
                      readOnly
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 dark:text-white mb-3">Theme</h3>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setTheme('light')}
                    className={`flex-1 p-3 rounded-lg border transition-colors ${theme === 'light'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-300 dark:border-gray-600'
                      }`}
                  >
                    <Sun className="w-5 h-5 mx-auto mb-1" />
                    <div className="text-xs">Light</div>
                  </button>
                  <button
                    onClick={() => setTheme('dark')}
                    className={`flex-1 p-3 rounded-lg border transition-colors ${theme === 'dark'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-300 dark:border-gray-600'
                      }`}
                  >
                    <Moon className="w-5 h-5 mx-auto mb-1" />
                    <div className="text-xs">Dark</div>
                  </button>
                  <button
                    onClick={() => setTheme('auto')}
                    className={`flex-1 p-3 rounded-lg border transition-colors ${theme === 'auto'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-300 dark:border-gray-600'
                      }`}
                  >
                    <Monitor className="w-5 h-5 mx-auto mb-1" />
                    <div className="text-xs">Auto</div>
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 dark:text-white mb-3">Data</h3>
                <div className="space-y-2">
                  <button className="w-full flex items-center space-x-3 p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                    <Download className="w-4 h-4 text-gray-500" />
                    <span className="text-sm">Export Chat History</span>
                  </button>
                  <button className="w-full flex items-center space-x-3 p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                    <Share className="w-4 h-4 text-gray-500" />
                    <span className="text-sm">Share Feedback</span>
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={logout}
                  className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-lg font-medium transition-colors"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Stress Library Modal */}
      {showStressLibrary && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowStressLibrary(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Stress Management Library</h2>
              <button
                onClick={() => setShowStressLibrary(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: 'Breathing Exercises', desc: 'Quick techniques for immediate relief', color: 'blue' },
                { title: 'Mindfulness', desc: 'Present-moment awareness practices', color: 'green' },
                { title: 'Progressive Relaxation', desc: 'Systematic muscle tension release', color: 'purple' },
                { title: 'Cognitive Techniques', desc: 'Reframe negative thought patterns', color: 'orange' },
                { title: 'Sleep Hygiene', desc: 'Better rest for stress recovery', color: 'indigo' },
                { title: 'Time Management', desc: 'Organize your day effectively', color: 'pink' }
              ].map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-xl border-2 border-${item.color}-200 dark:border-${item.color}-800 bg-${item.color}-50 dark:bg-${item.color}-900/20 hover:scale-105 transition-transform cursor-pointer`}
                >
                  <h3 className={`font-semibold text-${item.color}-900 dark:text-${item.color}-300 mb-2`}>
                    {item.title}
                  </h3>
                  <p className={`text-sm text-${item.color}-700 dark:text-${item.color}-400`}>
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <div className="flex items-center space-x-2 mb-2">
                <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="font-semibold text-blue-900 dark:text-blue-300">Need Help?</h3>
              </div>
              <p className="text-sm text-blue-700 dark:text-blue-200">
                Ask StressBot about any of these techniques in your chat for personalized guidance and step-by-step instructions.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}