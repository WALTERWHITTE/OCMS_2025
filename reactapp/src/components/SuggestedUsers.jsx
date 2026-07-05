import React, { useState, useEffect } from 'react';
import { charactersAPI, followAPI } from '../services/api';
import { showToast } from '../utils/toast';

const SuggestedUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSuggestedUsers();
  }, []);

  const loadSuggestedUsers = async () => {
    try {
      const response = await charactersAPI.getSuggested();
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to load suggested users');
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId) => {
    try {
      const user = users.find(u => u.userId === userId);
      const response = await followAPI.toggle(userId);
      
      if (response.data.following) {
        showToast(`Now following ${user.userName}`, 'success');
      } else {
        showToast(`Unfollowed ${user.userName}`, 'success');
      }
      
      loadSuggestedUsers();
    } catch (error) {
      console.error('Failed to follow user');
      showToast('Failed to follow user', 'error');
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-700">
        <h3 className="font-semibold text-white mb-3">Suggested Users</h3>
        <div className="animate-pulse space-y-2">
          {[1,2,3].map(i => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gray-600 rounded-full"></div>
              <div className="flex-1 h-4 bg-gray-600 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-700">
      <h3 className="font-semibold text-white mb-3">Suggested Users</h3>
      <div className="space-y-3">
        {users.map(user => (
          <div key={user.userId} className="flex items-center justify-between gap-2">
            <a href={`/profile/${user.userName}`} className="flex items-center gap-2 flex-1 min-w-0">
              <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {user.userName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-white text-sm truncate">{user.userName}</p>
                <p className="text-xs text-gray-400 truncate">@{user.userName}</p>
              </div>
            </a>
            <button
              onClick={() => handleFollow(user.userId)}
              className="px-2 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700 transition-colors flex-shrink-0"
            >
              Follow
            </button>
          </div>
        ))}
        {users.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-4">No suggestions available</p>
        )}
      </div>
    </div>
  );
};

export default SuggestedUsers;