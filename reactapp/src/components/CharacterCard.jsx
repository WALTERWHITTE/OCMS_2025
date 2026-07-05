import React, { useState, useEffect } from 'react';
import { charactersAPI, likesAPI, commentsAPI } from '../services/api';
import EditCharacterModal from './EditCharacterModal';
import CharacterImageModal from './CharacterImageModal';
import ChatModal from './ChatModal';
import TimeAgo from './TimeAgo';
import { useAuth } from '../contexts/AuthContext';
import { confirm } from '../utils/confirm';
import { showToast } from '../utils/toast';

const CharacterCard = ({ character, onUpdate, onDelete }) => {
  const { user } = useAuth();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [timeKey, setTimeKey] = useState(0);
  const [showChatModal, setShowChatModal] = useState(false);

  useEffect(() => {
    loadLikeStatus();
    loadComments();
    
    // Update time display every 30 seconds
    const timer = setInterval(() => {
      setTimeKey(prev => prev + 1);
    }, 30000);
    
    return () => clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [character.id]);

  const loadLikeStatus = async () => {
    try {
      const response = await likesAPI.getStatus(character.id);
      setLiked(response.data.liked);
      setLikeCount(response.data.count);
    } catch (error) {
      console.error('Failed to load like status');
    }
  };

  const loadComments = async () => {
    try {
      const response = await commentsAPI.getComments(character.id);
      const commentsData = response.data || [];
      // Load replies for each comment
      const commentsWithReplies = [];
      for (const comment of commentsData) {
        try {
          const repliesResponse = await commentsAPI.getReplies(comment.id);
          commentsWithReplies.push({ ...comment, replies: repliesResponse.data || [] });
        } catch (error) {
          commentsWithReplies.push({ ...comment, replies: [] });
        }
      }
      setComments(commentsWithReplies);
    } catch (error) {
      console.error('Failed to load comments', error);
      setComments([]);
    }
  };

  const handleLike = async () => {
    try {
      const response = await likesAPI.toggle(character.id);
      setLiked(response.data.liked);
      setLikeCount(response.data.count);
      // Add local activity and refresh
      if (response.data.liked) {
        if (window.addLocalActivity) {
          window.addLocalActivity('liked', character.characterName);
        }
        if (window.refreshActivities) {
          window.refreshActivities();
        }
      }
    } catch (error) {
      console.error('Failed to toggle like');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    try {
      await commentsAPI.addComment(character.id, newComment);
      setNewComment('');
      loadComments();
      // Add local activity and refresh
      if (window.addLocalActivity) {
        window.addLocalActivity('commented on', character.characterName);
      }
      if (window.refreshActivities) {
        window.refreshActivities();
      }
    } catch (error) {
      console.error('Failed to add comment:', error.response?.data || error.message);
      showToast('Failed to add comment. Please try again.', 'error');
    }
  };

  const handleAddReply = async (e, commentId) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    
    try {
      await commentsAPI.addReply(commentId, replyText);
      setReplyText('');
      setReplyTo(null);
      loadComments();
      // Add local activity and refresh
      if (window.addLocalActivity) {
        window.addLocalActivity('replied to', character.characterName);
      }
      if (window.refreshActivities) {
        window.refreshActivities();
      }
    } catch (error) {
      console.error('Failed to add reply:', error.response?.data || error.message);
      showToast('Failed to add reply. Please try again.', 'error');
    }
  };

  const handleDeleteComment = async (commentId) => {
    const confirmed = await confirm('Delete Comment', 'Are you sure you want to delete this comment? This action cannot be undone.');
    if (confirmed) {
      try {
        await commentsAPI.deleteComment(commentId);
        loadComments();
      } catch (error) {
        console.error('Failed to delete comment');
      }
    }
  };

  const handleDelete = async () => {
    const confirmed = await confirm('Delete Character', 'Are you sure you want to delete this character? This action cannot be undone.');
    if (confirmed) {
      try {
        setIsDeleting(true);
        await charactersAPI.delete(character.id);
        onDelete(character);
      } catch (error) {
        showToast('Failed to delete character', 'error');
      } finally {
        setIsDeleting(false);
      }
    }
  };



  return (
    <>
      <div className="bg-gray-800 rounded-xl border border-gray-700 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden group w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl mx-auto">
        <div className="p-3 sm:p-4 lg:p-6">
          {/* Post Header */}
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base lg:text-lg">
                {character.creator?.userName?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <div>
                <a href={`/profile/${character.creator?.userName}`} className="font-semibold text-white hover:text-red-300 transition-colors text-sm sm:text-base lg:text-lg">
                  @{character.creator?.userName || 'anonymous'}
                </a>
                <br />
                <TimeAgo 
                  dateString={character.createdAt} 
                  updatedAt={character.updatedAt}
                  className="text-gray-400 text-xs sm:text-sm"
                  key={timeKey}
                />
              </div>
            </div>
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              {/* Chat button for Studio Managers */}
              {user && (user.role === 'STUDIO_MANAGER' || user.role === 'SYSTEM_ADMIN') && user.userName !== character.creator?.userName && (
                <button 
                  onClick={() => setShowChatModal(true)} 
                  className="p-2 text-gray-400 hover:text-blue-500 rounded-full hover:bg-gray-700 transition-all"
                  title="Send Message"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </button>
              )}
              
              {/* Edit/Delete buttons for character owners or System Admins */}
              {user && (user.userName === character.creator?.userName || user.role === 'SYSTEM_ADMIN') && (
                <>
                  {(user.userName === character.creator?.userName && user.role !== 'GUEST') && (
                    <button onClick={() => setShowEditModal(true)} className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-700 transition-all">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                  )}
                  <button onClick={handleDelete} disabled={isDeleting} className="p-2 text-gray-400 hover:text-red-600 rounded-full hover:bg-gray-700 transition-all">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </>
              )}
            </div>
          </div>
          
          {/* Character Display */}
          <div className="w-full h-48 sm:h-56 lg:h-64 xl:h-72 bg-gradient-to-br from-red-900 to-red-700 rounded-lg mb-3 sm:mb-4 flex items-center justify-center overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform" onClick={() => setShowImageModal(true)}>
            <div className="text-center">
              <div className="w-16 h-16 sm:w-18 sm:h-18 lg:w-20 lg:h-20 bg-white/20 rounded-full flex items-center justify-center mb-2 sm:mb-3 mx-auto">
                <span className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white">{character.characterName?.charAt(0)?.toUpperCase()}</span>
              </div>
              <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-white mb-1 hover:text-red-300 transition-colors">{character.characterName}</h3>
              <p className="text-red-200 text-sm sm:text-base">{character.animeSeries}</p>
            </div>
          </div>
          
          {/* Character Stats */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-3 sm:mb-4">
            <div className="text-center py-2 sm:py-3 lg:py-4 bg-gray-700/50 rounded-lg">
              <div className="text-sm sm:text-lg lg:text-xl font-bold text-white">{character.age}</div>
              <div className="text-xs sm:text-sm text-gray-400">Age</div>
            </div>
            <div className="text-center py-2 sm:py-3 lg:py-4 bg-gray-700/50 rounded-lg">
              <div className="text-sm sm:text-lg lg:text-xl font-bold text-white">{character.powerLevel?.toLocaleString()}</div>
              <div className="text-xs sm:text-sm text-gray-400">Power</div>
            </div>
            <div className="text-center py-2 sm:py-3 lg:py-4 bg-gray-700/50 rounded-lg">
              <div className="text-xs sm:text-sm lg:text-base font-bold text-white truncate">{character.role}</div>
              <div className="text-xs sm:text-sm text-gray-400">Role</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-gray-700">
            <div className="flex items-center gap-4 sm:gap-6">
              <button 
                onClick={handleLike}
                className={`flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-medium ${liked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'} transition-all hover:scale-110`}
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {likeCount}
              </button>
              <button 
                onClick={() => setShowComments(!showComments)}
                className={`flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-medium transition-colors ${
                  showComments ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
                }`}
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                {comments.length}
              </button>
            </div>
          </div>
          
          {showComments && (
            <div className="mt-3 pt-3 border-t border-gray-700">
              <form onSubmit={handleAddComment} className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment... 😊"
                  className="flex-1 px-3 py-1 border border-gray-600 bg-gray-700 text-white rounded-full focus:ring-1 focus:ring-red-500 focus:border-transparent text-xs placeholder-gray-400"
                  style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
                />
                <button
                  type="submit"
                  className="px-3 py-1 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors text-xs font-medium"
                >
                  Post
                </button>
              </form>
              
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {comments.map((comment) => (
                  <div key={comment.id} className="bg-gray-700 rounded-lg p-2">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                          {comment.user?.userName?.charAt(0)?.toUpperCase()}
                        </div>
                        <a href={`/profile/${comment.user?.userName}`} className="text-xs font-medium text-red-400 hover:text-red-300">@{comment.user?.userName}</a>
                        <TimeAgo 
                          dateString={comment.createdAt} 
                          className="text-xs text-gray-400"
                          key={timeKey}
                        />
                      </div>
                      {user && (user.userName === comment.user?.userName || user.role === 'SYSTEM_ADMIN') && (
                        <button 
                          onClick={() => handleDeleteComment(comment.id)}
                          className="text-xs text-gray-400 hover:text-red-500 p-1"
                        >
                          ×
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-white mb-2" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>{comment.content}</p>
                    
                    {comment.replies?.map((reply) => (
                      <div key={reply.id} className="ml-4 mt-2 bg-gray-600 rounded p-2">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-red-400 rounded-full flex items-center justify-center text-white text-xs">
                              {reply.user?.userName?.charAt(0)?.toUpperCase()}
                            </div>
                            <span className="text-xs font-medium text-white">{reply.user?.userName}</span>
                            <TimeAgo 
                              dateString={reply.createdAt} 
                              className="text-xs text-gray-400"
                              key={timeKey}
                            />
                          </div>
                          {user && (user.userName === reply.user?.userName || user.role === 'SYSTEM_ADMIN') && (
                            <button 
                              onClick={() => handleDeleteComment(reply.id)}
                              className="text-xs text-gray-400 hover:text-red-500 p-1"
                            >
                              ×
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-white" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>{reply.content}</p>
                      </div>
                    ))}
                    
                    {replyTo === comment.id ? (
                      <form onSubmit={(e) => handleAddReply(e, comment.id)} className="flex gap-2 mt-2">
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Reply... 💬"
                          className="flex-1 px-2 py-1 border border-gray-600 bg-gray-600 text-white rounded text-xs placeholder-gray-400"
                          style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
                        />
                        <button type="submit" className="px-2 py-1 bg-red-600 text-white rounded text-xs">Reply</button>
                        <button type="button" onClick={() => setReplyTo(null)} className="px-2 py-1 bg-gray-600 text-white rounded text-xs">Cancel</button>
                      </form>
                    ) : (
                      <button 
                        onClick={() => setReplyTo(comment.id)}
                        className="text-xs text-gray-400 hover:text-red-500 mt-1"
                      >
                        Reply
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {showEditModal && (
        <EditCharacterModal
          character={character}
          onClose={() => setShowEditModal(false)}
          onSuccess={(updated) => { onUpdate(updated); setShowEditModal(false); }}
        />
      )}

      {showImageModal && (
        <CharacterImageModal
          character={character}
          onClose={() => setShowImageModal(false)}
          onLike={handleLike}
          liked={liked}
          likeCount={likeCount}
        />
      )}
      
      {showChatModal && (
        <ChatModal
          targetUser={character.creator}
          onClose={() => setShowChatModal(false)}
        />
      )}
    </>
  );
};

export default CharacterCard;