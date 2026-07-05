import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { showToast } from '../utils/toast';

const ChatModal = ({ targetUser, onClose }) => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const pollIntervalRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

  const emojis = ['😀', '😂', '😍', '🥰', '😊', '😎', '🤔', '😢', '😭', '😡', '👍', '👎', '❤️', '💯', '🔥', '✨', '🎉', '👏', '🙏', '💪', '🤝', '👋', '😴', '🤗', '😇', '🥳', '🤩', '😋', '🤤', '🙄'];

  useEffect(() => {
    loadConversation();
    // Start real-time polling
    pollIntervalRef.current = setInterval(() => {
      loadConversation(true);
    }, 2000);
    
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [targetUser]);

  useEffect(() => {
    if (shouldAutoScroll) {
      scrollToBottom();
    }
  }, [messages, shouldAutoScroll]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversation = async (isPolling = false) => {
    try {
      const response = await fetch(`/api/messages/conversation/${encodeURIComponent(targetUser.userName)}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        
        // Only update if messages changed (for smooth animations)
        if (JSON.stringify(data) !== JSON.stringify(messages)) {
          setMessages(data);
          
          // Only mark as read and refresh counts on initial load, not polling
          if (!isPolling) {
            const markReadResponse = await fetch(`/api/messages/mark-read/${encodeURIComponent(targetUser.userName)}`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`
              }
            });
            
            if (markReadResponse.ok) {
              if (window.refreshUnreadCount) {
                window.refreshUnreadCount();
              }
              if (window.refreshConversations) {
                window.refreshConversations();
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Failed to load conversation:', error);
    }
  };

  const addEmoji = (emoji) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
    inputRef.current?.focus();
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageContent = newMessage;
    setNewMessage('');
    setLoading(true);
    setShowEmojiPicker(false);
    setIsTyping(false);
    
    try {
      const response = await fetch('/api/messages/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          receiverName: targetUser.userName,
          content: messageContent
        })
      });

      if (response.ok) {
        setShouldAutoScroll(true);
        loadConversation();
        if (window.refreshUnreadCount) {
          setTimeout(() => window.refreshUnreadCount(), 1000);
        }
      } else {
        const errorData = await response.json();
        showToast(errorData.message || 'Failed to send message', 'error');
        setNewMessage(messageContent);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      setNewMessage(messageContent);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    setIsTyping(e.target.value.length > 0);
  };

  const deleteMessage = async (messageId) => {
    if (!messageId) {
      console.error('Message ID is undefined');
      return;
    }
    
    try {
      const response = await fetch(`/api/messages/delete/${messageId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        loadConversation();
      } else {
        const errorData = await response.json();
        showToast(errorData.message || 'Failed to delete message', 'error');
      }
    } catch (error) {
      console.error('Failed to delete message:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-gray-800 rounded-2xl border border-gray-700 w-full max-w-md h-[85vh] sm:h-96 flex flex-col max-h-[600px]">
        {/* Header */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-700 flex-shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm flex-shrink-0">
              {targetUser.userName?.charAt(0)?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 
                className="font-semibold text-white text-sm sm:text-base truncate cursor-pointer hover:text-red-300 transition-colors"
                onClick={() => {
                  onClose();
                  navigate(`/profile/${targetUser.userName}`);
                }}
              >
                {targetUser.userName}
              </h3>
              <p className="text-xs text-gray-400">Chat</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-700 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Messages */}
        <div 
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 scrollbar-hide" 
          style={{scrollbarWidth: 'none', msOverflowStyle: 'none'}}
          onScroll={(e) => {
            const { scrollTop, scrollHeight, clientHeight } = e.target;
            const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
            setShouldAutoScroll(isAtBottom);
          }}
        >
          {messages.map((message, index) => (
            <div
              key={message.id || index}
              className={`flex group animate-slide-up ${message.sender?.userName === user?.userName ? 'justify-end' : 'justify-start'}`}
              style={{animationDelay: `${index * 50}ms`}}
            >
              <div className="flex items-end gap-1 max-w-[75%] sm:max-w-xs">
                <div
                  className={`px-3 py-2 rounded-lg text-xs sm:text-sm transform transition-all duration-200 hover:scale-105 ${
                    message.sender?.userName === user?.userName
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-700 text-gray-200'
                  }`}
                >
                  <p className="break-words">{message.content}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {message.sender?.userName === user?.userName && (
                  <button
                    onClick={() => deleteMessage(message.id)}
                    className="p-1 text-gray-400 hover:text-red-400 transition-all duration-200 opacity-0 group-hover:opacity-100 hover:scale-110"
                    title="Delete message"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>

        {/* Emoji Picker */}
        {showEmojiPicker && (
          <div className="border-t border-gray-700 p-3 bg-gray-750">
            <div className="grid grid-cols-8 sm:grid-cols-10 gap-2 max-h-32 overflow-y-auto scrollbar-hide">
              {emojis.map((emoji, index) => (
                <button
                  key={index}
                  onClick={() => addEmoji(emoji)}
                  className="text-lg sm:text-xl p-1 hover:bg-gray-600 rounded transition-colors"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <form onSubmit={sendMessage} className="p-3 sm:p-4 border-t border-gray-700 flex-shrink-0">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="px-2 py-2 text-gray-400 hover:text-white transition-colors flex-shrink-0"
            >
              😊
            </button>
            <input
              ref={inputRef}
              type="text"
              value={newMessage}
              onChange={handleInputChange}
              placeholder="Type a message..."
              className="flex-1 px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-xs sm:text-sm placeholder-gray-400 transition-all duration-200"
            />
            <button
              type="submit"
              disabled={loading || !newMessage.trim()}
              className="px-3 sm:px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm font-medium flex-shrink-0"
            >
              <span className="hidden sm:inline">Send</span>
              <svg className="w-4 h-4 sm:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatModal;