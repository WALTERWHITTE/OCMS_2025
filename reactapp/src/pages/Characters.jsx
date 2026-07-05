import React, { useState, useEffect, useContext } from 'react';
import { charactersAPI, userAPI, activityAPI } from '../services/api';
import CharacterCard from '../components/CharacterCard';
import AddCharacterModal from '../components/AddCharacterModal';
import UserSearch from '../components/UserSearch';
import SuggestedUsers from '../components/SuggestedUsers';
import TimeAgo from '../components/TimeAgo';
import { AuthContext } from '../contexts/AuthContext';

const Characters = () => {
  const { user } = useContext(AuthContext);
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [activities, setActivities] = useState([]);
  const [userStats, setUserStats] = useState({ charactersCount: 0, followersCount: 0, followingCount: 0 });
  const [pagination, setPagination] = useState({
    page: 0,
    size: 12,
    totalElements: 0,
    totalPages: 0
  });
  const [sorting, setSorting] = useState({
    sortBy: 'id',
    sortDir: 'desc'
  });

  useEffect(() => {
    const loadCharacters = async () => {
      try {
        setLoading(true);
        const urlParams = new URLSearchParams(window.location.search);
        const pageFromUrl = parseInt(urlParams.get('page')) || 0;
        setPagination(prev => ({ ...prev, page: pageFromUrl }));
        const response = await charactersAPI.getAll({ page: pageFromUrl, size: 12, sortBy: 'id', sortDir: 'desc' });
        setCharacters(response.data.content);
        setPagination({
          page: response.data.number,
          size: response.data.size,
          totalElements: response.data.totalElements,
          totalPages: response.data.totalPages
        });
      } catch (err) {
        console.error('Failed to fetch characters');
      } finally {
        setLoading(false);
      }
    };
    
    const loadUserStats = async () => {
      if (user?.userName) {
        try {
          const response = await userAPI.getProfile(user.userName);
          setUserStats({
            charactersCount: response.data.charactersCount,
            followersCount: response.data.followersCount,
            followingCount: response.data.followingCount
          });
        } catch (error) {
          console.error('Failed to load user stats');
        }
      }
    };
    
    loadCharacters();
    loadUserStats();
  }, [user]);

  const fetchCharacters = async (params = {}) => {
    try {
      setLoading(true);
      const requestParams = {
        page: params.page ?? pagination.page,
        size: params.size ?? pagination.size,
        sortBy: params.sortBy ?? sorting.sortBy,
        sortDir: params.sortDir ?? sorting.sortDir,
        search: params.search ?? searchTerm,
        filter: params.filter ?? activeFilter,
        followedOnly: false // Show all characters for now
      };
      const response = await charactersAPI.getAll(requestParams);
      setCharacters(response.data.content || []);
      setPagination({
        page: response.data.number || 0,
        size: response.data.size || 12,
        totalElements: response.data.totalElements || 0,
        totalPages: response.data.totalPages || 0
      });
    } catch (err) {
      console.error('Failed to fetch characters', err);
      setCharacters([]);
    } finally {
      setLoading(false);
    }
  };

  const loadActivities = async () => {
    try {
      const response = await activityAPI.getUserActivities({ page: 0, size: 5 });
      setActivities(response.data.content || []);
    } catch (error) {
      console.error('Failed to load activities', error);
      // Fallback to local storage activities if API fails
      const localActivities = JSON.parse(localStorage.getItem('userActivities') || '[]');
      setActivities(localActivities.slice(0, 5));
    }
  };

  const addLocalActivity = (action, targetName) => {
    const activity = {
      id: Date.now(),
      action,
      targetName,
      createdAt: new Date().toISOString()
    };
    const existing = JSON.parse(localStorage.getItem('userActivities') || '[]');
    const updated = [activity, ...existing].slice(0, 10);
    localStorage.setItem('userActivities', JSON.stringify(updated));
    setActivities(updated.slice(0, 5));
  };

  useEffect(() => {
    if (user) {
      loadActivities();
    }
  }, [user]);

  // Load activities on component mount and periodically
  useEffect(() => {
    loadActivities();
    const interval = setInterval(loadActivities, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  // Make refresh function available globally
  useEffect(() => {
    window.refreshActivities = loadActivities;
    window.addLocalActivity = addLocalActivity;
    return () => {
      delete window.refreshActivities;
      delete window.addLocalActivity;
    };
  }, []);

  // Swipe gesture handlers
  const handleTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;
    
    // Open sidebar on left swipe from anywhere on screen
    if (isLeftSwipe && !showSidebar) {
      setShowSidebar(true);
    }
    // Close sidebar on right swipe when sidebar is open
    if (isRightSwipe && showSidebar) {
      setShowSidebar(false);
    }
  };

  // Prevent background scroll when sidebar is open
  useEffect(() => {
    if (showSidebar) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showSidebar]);

  const handleSearch = (value) => {
    setSearchTerm(value);
    setActiveFilter('');
  };

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchCharacters({ search: searchTerm, filter: '', page: 0 });
    }, 500);
    return () => clearTimeout(timeoutId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  const handleFilter = (filterValue) => {
    setActiveFilter(filterValue);
    setSearchTerm('');
    fetchCharacters({ filter: filterValue, search: '', page: 0 });
  };

  const handleSort = (sortBy) => {
    const newSortDir = sorting.sortBy === sortBy && sorting.sortDir === 'asc' ? 'desc' : 'asc';
    setSorting({ sortBy, sortDir: newSortDir });
    fetchCharacters({ sortBy, sortDir: newSortDir, page: 0 });
  };

  const handlePageChange = (newPage) => {
    const url = new URL(window.location);
    url.searchParams.set('page', newPage);
    window.history.pushState({}, '', url);
    fetchCharacters({ page: newPage });
  };

  const handleCharacterAdded = (character) => {
    fetchCharacters();
    addLocalActivity('created', character.characterName);
    loadActivities();
    setShowAddModal(false);
  };

  const handleCharacterUpdated = (character) => {
    fetchCharacters();
    addLocalActivity('updated', character.characterName);
    loadActivities();
  };

  const handleCharacterDeleted = (character) => {
    fetchCharacters();
    addLocalActivity('deleted', character.characterName);
    loadActivities();
  };

  const filterChips = [
    { label: 'Protagonist', value: 'protagonist' },
    { label: 'Villain', value: 'villain' },
    { label: 'Age > 1000', value: 'age1000' },
    { label: 'Power > 9000', value: 'power9000' }
  ];

  const trendingCharacters = characters.slice(0, 3);

  if (loading && characters.length === 0) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-red-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 lg:flex" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
      {/* Main Feed */}
      <div className="flex-1 lg:h-screen lg:overflow-y-auto scrollbar-hide">
            {/* Floating Header */}
            <div className="sticky top-0 z-10 bg-gray-800 shadow-lg p-3 sm:p-4 sm:m-2 sm:rounded-lg border-b lg:border lg:border-gray-700 backdrop-blur-sm bg-gray-800/95">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowSidebar(true)}
                    className="lg:hidden p-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                  <h1 className="text-lg sm:text-xl font-bold text-white">AnimeHub Feed</h1>
                </div>
                {user && user.role !== 'GUEST' && (
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 text-sm sm:text-base"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add
                  </button>
                )}
              </div>

              {/* Search Bar */}
              <div className="relative mb-4">
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search characters, series, roles..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm sm:text-base placeholder-gray-400"
                />
              </div>

              {/* Sort & Filter */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-4">
                <span className="text-sm font-medium text-gray-300">Sort:</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'characterName', label: 'Name' },
                    { key: 'animeSeries', label: 'Series' },
                    { key: 'age', label: 'Age' },
                    { key: 'powerLevel', label: 'Power' }
                  ].map((sort) => (
                    <button
                      key={sort.key}
                      onClick={() => handleSort(sort.key)}
                      className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                        sorting.sortBy === sort.key
                          ? 'bg-red-900 text-red-300'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      {sort.label}
                      {sorting.sortBy === sort.key && (
                        <span className="ml-1">{sorting.sortDir === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </button>
                  ))}
                  {sorting.sortBy !== 'id' && (
                    <button
                      onClick={() => {
                        setSorting({ sortBy: 'id', sortDir: 'desc' });
                        fetchCharacters({ sortBy: 'id', sortDir: 'desc', page: 0 });
                      }}
                      className="px-2 sm:px-3 py-1 bg-red-900 text-red-300 rounded-full text-xs sm:text-sm hover:bg-red-800 transition-colors"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Filter Chips */}
              <div className="flex flex-wrap gap-2">
                {filterChips.map((chip) => (
                  <button
                    key={chip.value}
                    onClick={() => handleFilter(chip.value)}
                    className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm transition-colors ${
                      activeFilter === chip.value
                        ? 'bg-red-900 text-red-300'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
                {activeFilter && (
                  <button
                    onClick={() => {
                      setActiveFilter('');
                      fetchCharacters({ filter: '', page: 0 });
                    }}
                    className="px-2 sm:px-3 py-1 bg-red-900 text-red-300 rounded-full text-xs sm:text-sm hover:bg-red-800 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Pagination - Top */}
            {pagination.totalPages > 1 && (
              <div className="bg-gray-800 rounded-lg shadow-sm p-3 sm:p-4 mx-2 sm:mx-4 mb-4 flex flex-col sm:flex-row items-center justify-between gap-3 border border-gray-700">
                <div className="text-xs sm:text-sm text-gray-300 text-center sm:text-left">
                  {pagination.page * pagination.size + 1}-{Math.min((pagination.page + 1) * pagination.size, pagination.totalElements)} of {pagination.totalElements}
                </div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 0}
                    className="px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-gray-700 text-gray-300 hover:bg-gray-600"
                  >
                    Prev
                  </button>
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    const pageNum = pagination.page < 3 ? i : pagination.page - 2 + i;
                    if (pageNum >= pagination.totalPages) return null;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                          pagination.page === pageNum
                            ? 'bg-red-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        {pageNum + 1}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page >= pagination.totalPages - 1}
                    className="px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-gray-700 text-gray-300 hover:bg-gray-600"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {/* Character Feed */}
            <div className="space-y-6 mb-6 px-2 sm:px-4">
              {characters.map(character => (
                <CharacterCard
                  key={character.id}
                  character={character}
                  onUpdate={handleCharacterUpdated}
                  onDelete={handleCharacterDeleted}
                />
              ))}
            </div>

            {/* Pagination - Bottom */}
            {pagination.totalPages > 1 && (
              <div className="bg-gray-800 rounded-lg shadow-sm p-3 sm:p-4 mx-2 sm:mx-4 flex flex-col sm:flex-row items-center justify-between gap-3 border border-gray-700">
                <div className="text-xs sm:text-sm text-gray-300 text-center sm:text-left">
                  {pagination.page * pagination.size + 1}-{Math.min((pagination.page + 1) * pagination.size, pagination.totalElements)} of {pagination.totalElements}
                </div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 0}
                    className="px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-gray-700 text-gray-300 hover:bg-gray-600"
                  >
                    Prev
                  </button>
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    const pageNum = pagination.page < 3 ? i : pagination.page - 2 + i;
                    if (pageNum >= pagination.totalPages) return null;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                          pagination.page === pageNum
                            ? 'bg-red-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        {pageNum + 1}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page >= pagination.totalPages - 1}
                    className="px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-gray-700 text-gray-300 hover:bg-gray-600"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
      </div>

      {/* Mobile Sidebar Overlay */}
      {showSidebar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 lg:hidden" onClick={() => setShowSidebar(false)} />
      )}
      
      {/* Sidebar */}
      <div className={`fixed lg:relative top-0 right-0 w-80 lg:w-96 h-screen overflow-y-auto scrollbar-hide bg-gray-900 lg:bg-transparent transform transition-transform duration-300 z-50 lg:z-auto lg:transform-none ${
        showSidebar ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-4 space-y-4">
            {/* User Search */}
            <div className="bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-700">
              <h3 className="font-semibold text-white mb-3">Find Users</h3>
              <UserSearch />
            </div>
            
            {/* User Profile Card */}
            <div className="bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-700">
              <div className="flex items-center gap-3 mb-3">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center text-white font-bold overflow-hidden">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.userName} className="w-full h-full object-cover" />
                    ) : (
                      user?.userName?.charAt(0)?.toUpperCase() || 'U'
                    )}
                  </div>
                  {user?.role && (
                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-gray-800 ${
                      user.role === 'SYSTEM_ADMIN' ? 'bg-purple-500' :
                      user.role === 'STUDIO_MANAGER' ? 'bg-blue-500' :
                      user.role === 'DESIGNER' || user.role === 'WRITER' ? 'bg-green-500' :
                      'bg-gray-500'
                    }`}></div>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-white">{user?.userName || 'Guest User'}</h3>
                  <div className="flex flex-col gap-1">
                    <p className="text-sm text-gray-400">
                      {user?.userName ? `@${user.userName}` : 'Not logged in'}
                    </p>
                    {user?.role && (
                      <span className={`px-2 py-1 rounded-full text-xs whitespace-nowrap self-start ${
                        user.role === 'SYSTEM_ADMIN' ? 'bg-purple-900 text-purple-300' :
                        user.role === 'STUDIO_MANAGER' ? 'bg-blue-900 text-blue-300' :
                        user.role === 'DESIGNER' || user.role === 'WRITER' ? 'bg-green-900 text-green-300' :
                        'bg-gray-900 text-gray-300'
                      }`}>
                        {user.role.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className={`${user?.role === 'GUEST' ? 'grid grid-cols-2' : 'grid grid-cols-3'} gap-2 text-center`}>
                {user?.role !== 'GUEST' && (
                  <div>
                    <div className="font-bold text-white">{userStats.charactersCount}</div>
                    <div className="text-xs text-gray-400">Characters</div>
                  </div>
                )}
                <div>
                  <div className="font-bold text-white">{userStats.followingCount}</div>
                  <div className="text-xs text-gray-400">Following</div>
                </div>
                <div>
                  <div className="font-bold text-white">{userStats.followersCount}</div>
                  <div className="text-xs text-gray-400">Followers</div>
                </div>
              </div>
            </div>
            
            {/* Suggested Users */}
            <SuggestedUsers />

            {/* Recent Characters */}
            <div className="bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-700">
              <h3 className="font-semibold text-white mb-3">Recents</h3>
              <div className="space-y-3">
                {trendingCharacters.map((character, idx) => (
                  <div key={character.id} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {character.characterName?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white text-sm truncate">{character.characterName}</p>
                      <p className="text-xs text-gray-400 truncate">{character.animeSeries}</p>
                    </div>
                    <div className="text-xs text-gray-500">#{idx + 1}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-700">
              <h3 className="font-semibold text-white mb-3">Recent Activity</h3>
              <div className="space-y-3">
                {activities.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-4">No recent activity</p>
                ) : (
                  activities.map((activity, idx) => (
                    <div key={activity.id || idx} className="flex items-center gap-2 text-sm">
                      <div className="w-6 h-6 bg-gray-700 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                        </svg>
                      </div>
                      <span className="text-gray-300 flex-1">
                        You {activity.action} <span className="font-medium text-white">{activity.targetName || activity.character}</span>
                      </span>
                      <TimeAgo 
                        dateString={activity.createdAt} 
                        className="text-gray-500 text-xs"
                      />
                    </div>
                  ))
                )}
              </div>
        </div>
        </div>
        
        {/* Close button for mobile */}
        <button
          onClick={() => setShowSidebar(false)}
          className="lg:hidden fixed top-4 right-4 p-2 bg-gray-800 text-gray-400 hover:text-white rounded-full z-60"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {showAddModal && (
        <AddCharacterModal
          onClose={() => setShowAddModal(false)}
          onSuccess={handleCharacterAdded}
        />
      )}
    </div>
  );
};

export default Characters;