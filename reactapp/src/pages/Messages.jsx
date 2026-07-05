import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ChatModal from '../components/ChatModal';

const Messages = () => {
  const { user, token } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showChatModal, setShowChatModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadConversations = async () => {
    try {
      if (!token) {
        console.error('No token available');
        setLoading(false);
        return;
      }
      
      const response = await fetch('/api/messages/conversations', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setConversations(data);
      } else {
        console.error('Failed to fetch conversations:', response.status);
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadConversations();
    }
  }, [token]);

  useEffect(() => {
    // Expose loadConversations globally for other components to trigger refresh
    window.refreshConversations = loadConversations;
    return () => {
      delete window.refreshConversations;
    };
  }, [loadConversations]);

  const openChat = (targetUser) => {
    setSelectedUser(targetUser);
    setShowChatModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-900 py-4 sm:py-8">
      <div className="max-w-4xl mx-auto px-2 sm:px-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-4 sm:mb-8">Messages</h1>
        
        {loading ? (
          <div className="space-y-3 sm:space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="bg-gray-800 rounded-lg p-3 sm:p-4 border border-gray-700 animate-pulse">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-700 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-700 rounded w-24 mb-2"></div>
                    <div className="h-3 bg-gray-700 rounded w-32"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <div className="bg-gray-800 rounded-lg p-4 sm:p-8 text-center border border-gray-700 animate-fade-in">
            <div className="text-gray-400 mb-4">
              <svg className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.959 8.959 0 01-4.906-1.456L3 21l2.544-5.094A8.959 8.959 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">No conversations yet</h3>
            <p className="text-gray-400">
              {user?.role === 'STUDIO_MANAGER' || user?.role === 'SYSTEM_ADMIN' 
                ? 'Start a conversation by visiting a user\'s profile and clicking the Message button.'
                : user?.role === 'DESIGNER'
                ? 'Studio Managers who have messaged you will appear here. You can reply to their messages.'
                : 'Studio Managers can initiate conversations with you.'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {conversations.map((conversation, index) => (
              <div
                key={conversation.userId}
                onClick={() => openChat(conversation)}
                className="bg-gray-800 rounded-lg p-3 sm:p-4 border border-gray-700 hover:bg-gray-750 cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg animate-fade-in relative"
                style={{animationDelay: `${index * 100}ms`}}
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center text-white font-bold overflow-hidden">
                      {conversation.avatar ? (
                        <img src={conversation.avatar} alt={conversation.userName} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-sm sm:text-base">{conversation.userName?.charAt(0)?.toUpperCase()}</span>
                      )}
                    </div>
                    {(conversation.unreadCount || 0) > 0 && (
                      <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center animate-pulse text-[10px] sm:text-xs">
                        {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white text-sm sm:text-base truncate">
                      {conversation.userName}
                      {(conversation.unreadCount || 0) > 0 && (
                        <span className="ml-2 inline-block w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                      )}
                    </h3>
                    <p className="text-gray-400 text-xs sm:text-sm truncate">{conversation.userEmail}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {(conversation.unreadCount || 0) > 0 && (
                      <div className="bg-red-500 text-white text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-medium">
                        {conversation.unreadCount}
                      </div>
                    )}
                    <div className="text-gray-400">
                      <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showChatModal && selectedUser && (
        <ChatModal
          targetUser={selectedUser}
          onClose={() => {
            setShowChatModal(false);
            setSelectedUser(null);
            loadConversations();
          }}
        />
      )}
    </div>
  );
};

export default Messages;