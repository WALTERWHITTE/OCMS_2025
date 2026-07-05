import React, { useState } from 'react';
import { followAPI } from '../services/api';

const UserSearch = () => {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    const value = e.target.value;
    setQuery(value);
    
    if (value.length > 1) {
      setLoading(true);
      try {
        const response = await followAPI.searchUsers(value);
        setUsers(response.data);
      } catch (error) {
        console.error('Failed to search users');
      } finally {
        setLoading(false);
      }
    } else {
      setUsers([]);
    }
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={query}
        onChange={handleSearch}
        placeholder="Search @username..."
        className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:ring-2 focus:ring-red-500 focus:border-transparent placeholder-gray-400 text-sm"
      />
      
      {users.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-gray-700 rounded-lg mt-1 border border-gray-600 max-h-48 overflow-y-auto z-10">
          {users.map(user => (
            <a
              key={user.userId}
              href={`/profile/${user.userName}`}
              className="flex items-center gap-2 p-2 hover:bg-gray-600 transition-colors"
            >
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                {user.userName.charAt(0).toUpperCase()}
              </div>
              <span className="text-white text-sm">@{user.userName}</span>
            </a>
          ))}
        </div>
      )}
      
      {loading && (
        <div className="absolute top-full left-0 right-0 bg-gray-700 rounded-lg mt-1 border border-gray-600 p-2">
          <div className="text-gray-400 text-sm text-center">Searching...</div>
        </div>
      )}
    </div>
  );
};

export default UserSearch;