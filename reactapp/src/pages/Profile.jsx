import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { userAPI, followAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import CharacterCard from '../components/CharacterCard';
import ChatModal from '../components/ChatModal';
import { showToast } from '../utils/toast';
import { confirm } from '../utils/confirm';

const Profile = () => {
  const { userName } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [characters, setCharacters] = useState([]);
  const [pagination, setPagination] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [search, setSearch] = useState('');
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ profilePic: '', bio: '' });
  const [showImageModal, setShowImageModal] = useState(false);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [followers, setFollowers] = useState([]);
  const [followingUsers, setFollowingUsers] = useState([]);
  const [showChatModal, setShowChatModal] = useState(false);

  useEffect(() => {
    loadProfile();
    loadCharacters();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userName]);

  useEffect(() => {
    if (profile?.user) {
      setEditForm({
        profilePic: profile.user.avatar || '',
        bio: profile.user.bio || ''
      });
    }
  }, [profile]);

  const loadProfile = async () => {
    try {
      const response = await userAPI.getProfile(userName);
      setProfile(response.data);
      if (currentUser && response.data.user.userId !== currentUser.userId) {
        const followStatus = await followAPI.getStatus(response.data.user.userId);
        setFollowing(followStatus.data.following);
      }
    } catch (error) {
      console.error('Failed to load profile');
    }
  };

  const loadCharacters = async (page = 0, searchQuery = '') => {
    try {
      setLoading(true);
      const response = await userAPI.getUserCharacters(userName, { page, search: searchQuery });
      console.log('Characters response:', response.data);
      setCharacters(response.data.content || []);
      setPagination({
        page: response.data.number || 0,
        totalPages: response.data.totalPages || 0,
        totalElements: response.data.totalElements || 0
      });
    } catch (error) {
      console.error('Failed to load characters', error);
      setCharacters([]);
    } finally {
      setLoading(false);
    }
  };



  const handleFollow = async () => {
    try {
      const response = await followAPI.toggle(profile.user.userId);
      const newFollowingState = response.data.following;
      setFollowing(newFollowingState);
      setProfile(prev => ({
        ...prev,
        followersCount: response.data.followersCount
      }));
      
      // Show success message
      if (newFollowingState) {
        showToast(`Now following ${profile.user.userName}`, 'success');
      } else {
        showToast(`Unfollowed ${profile.user.userName}`, 'success');
      }
    } catch (error) {
      console.error('Failed to toggle follow', error);
      showToast('Failed to follow/unfollow user', 'error');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadCharacters(0, search);
  };

  const handleShowFollowers = async () => {
    try {
      const response = await followAPI.getFollowers();
      setFollowers(response.data);
      setShowFollowersModal(true);
    } catch (error) {
      console.error('Failed to load followers');
    }
  };

  const handleShowFollowing = async () => {
    try {
      const response = await followAPI.getFollowing();
      setFollowingUsers(response.data);
      setShowFollowingModal(true);
    } catch (error) {
      console.error('Failed to load following');
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = await confirm(
      'Delete Account', 
      `Are you sure you want to delete ${isOwnProfile ? 'your' : profile.user.userName + "'s"} account? This action cannot be undone and will permanently delete all data.`
    );
    
    if (confirmed) {
      try {
        await userAPI.deleteAccount(profile.user.userName);
        showToast('Account deleted successfully', 'success');
        
        if (isOwnProfile) {
          // If deleting own account, logout and redirect to home
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/';
        } else {
          // If SYSTEM_ADMIN deleting other account, just navigate to characters
          navigate('/characters');
        }
      } catch (error) {
        showToast('Failed to delete account', 'error');
      }
    }
  };

  useEffect(() => {
    const handleModalOpen = (isOpen) => {
      document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    };
    
    handleModalOpen(showImageModal || showFollowersModal || showFollowingModal || showEditModal);
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showImageModal, showFollowersModal, showFollowingModal, showEditModal]);

  if (!profile) return <div className="min-h-screen bg-gray-900 flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-2 border-red-500 border-t-transparent"></div></div>;

  const isOwnProfile = currentUser && currentUser.userName === profile.user.userName;

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <div className="bg-gray-800 rounded-lg p-4 sm:p-6 mb-6 border border-gray-700">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-8">
            <div className="relative">
              <div 
                className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center text-white text-2xl sm:text-3xl font-bold overflow-hidden cursor-pointer hover:scale-105 transition-transform flex-shrink-0"
                onClick={() => profile.user.avatar && setShowImageModal(true)}
              >
                {profile.user.avatar ? (
                  <img src={profile.user.avatar} alt={profile.user.userName} className="w-full h-full object-cover" />
                ) : (
                  profile.user.userName.charAt(0).toUpperCase()
                )}
              </div>
              {profile.role && (
                <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-gray-800 ${
                  profile.role === 'SYSTEM_ADMIN' ? 'bg-purple-500' :
                  profile.role === 'STUDIO_MANAGER' ? 'bg-blue-500' :
                  profile.role === 'DESIGNER' || profile.role === 'WRITER' ? 'bg-green-500' :
                  'bg-gray-500'
                }`}></div>
              )}
            </div>
            <div className="flex-1 w-full sm:w-auto">
              <div className="flex flex-col items-center gap-2 mb-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:mb-2">
                <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-center sm:gap-4">
                  <h1 className="text-xl sm:text-2xl font-bold text-white text-center sm:text-left">{profile.user.userName}</h1>
                  {isOwnProfile ? (
                    <button
                      onClick={() => setShowEditModal(true)}
                      className="px-3 py-1.5 sm:px-4 sm:py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium text-sm sm:text-base whitespace-nowrap"
                    >
                      Edit Profile
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={handleFollow}
                        className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg font-medium transition-colors text-sm sm:text-base whitespace-nowrap ${
                          following 
                            ? 'bg-gray-700 text-white hover:bg-gray-600' 
                            : 'bg-red-600 text-white hover:bg-red-700'
                        }`}
                      >
                        {following ? 'Following' : 'Follow'}
                      </button>
                      {currentUser && (currentUser.role === 'STUDIO_MANAGER' || currentUser.role === 'SYSTEM_ADMIN') && (
                        <button
                          onClick={() => setShowChatModal(true)}
                          className="px-3 py-1.5 sm:px-4 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm sm:text-base whitespace-nowrap"
                        >
                          Message
                        </button>
                      )}
                    </div>
                  )}
                </div>
                {((isOwnProfile) || (currentUser && currentUser.role === 'SYSTEM_ADMIN')) && (
                  <button
                    onClick={handleDeleteAccount}
                    className="px-2 py-1 sm:px-3 sm:py-1.5 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors font-medium text-xs sm:text-sm whitespace-nowrap"
                  >
                    Delete
                  </button>
                )}
              </div>
              <div className="text-center sm:text-left mb-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                  <p className="text-gray-400 text-sm sm:text-base">@{profile.user.userName}</p>
                  {profile.role && (
                    <span className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${
                      profile.role === 'SYSTEM_ADMIN' ? 'bg-purple-900 text-purple-300' :
                      profile.role === 'STUDIO_MANAGER' ? 'bg-blue-900 text-blue-300' :
                      profile.role === 'DESIGNER' || profile.role === 'WRITER' ? 'bg-green-900 text-green-300' :
                      'bg-gray-900 text-gray-300'
                    }`}>
                      {profile.role.replace('_', ' ')}
                    </span>
                  )}
                </div>
                <p className="text-gray-300 mb-2 text-sm sm:text-base">{profile.user.userEmail}</p>
                {profile.user.bio && <p className="text-gray-300 text-sm sm:text-base">{profile.user.bio}</p>}
              </div>
              <div className={`flex ${profile.role === 'GUEST' ? 'justify-start gap-8' : 'justify-center sm:justify-start gap-6 sm:gap-8'}`}>
                {profile.role !== 'GUEST' && (
                  <div className="text-center flex-1 max-w-[80px] p-1 sm:p-2">
                    <div className="text-lg sm:text-xl font-bold text-white">{profile.charactersCount}</div>
                    <div className="text-xs sm:text-sm text-gray-400">Characters</div>
                  </div>
                )}
                <div 
                  className={`text-center ${profile.role === 'GUEST' ? 'w-20' : 'flex-1 max-w-[80px]'} p-1 sm:p-2 ${isOwnProfile ? 'cursor-pointer hover:bg-gray-700 rounded transition-colors' : ''}`}
                  onClick={() => isOwnProfile && handleShowFollowers()}
                >
                  <div className="text-lg sm:text-xl font-bold text-white">{profile.followersCount}</div>
                  <div className="text-xs sm:text-sm text-gray-400">Followers</div>
                </div>
                <div 
                  className={`text-center ${profile.role === 'GUEST' ? 'w-20' : 'flex-1 max-w-[80px]'} p-1 sm:p-2 ${isOwnProfile ? 'cursor-pointer hover:bg-gray-700 rounded transition-colors' : ''}`}
                  onClick={() => isOwnProfile && handleShowFollowing()}
                >
                  <div className="text-lg sm:text-xl font-bold text-white">{profile.followingCount}</div>
                  <div className="text-xs sm:text-sm text-gray-400">Following</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar or Guest Message */}
        {profile.role !== 'GUEST' ? (
          <div className="bg-gray-800 rounded-lg p-3 sm:p-4 mb-6 border border-gray-700">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 sm:gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search characters by name, series, role..."
                className="flex-1 px-3 sm:px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:ring-2 focus:ring-red-500 focus:border-transparent placeholder-gray-400 text-sm sm:text-base"
              />
              <button
                type="submit"
                className="px-4 sm:px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm sm:text-base"
              >
                Search
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-gray-700 text-center">
            <div className="text-gray-400 mb-2">
              <svg className="w-12 h-12 mx-auto mb-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-white font-semibold mb-2">Guest User</h3>
            <p className="text-gray-400 text-sm">
              Guest users can view, like, and comment on characters but cannot create their own characters.
            </p>
          </div>
        )}

        {/* Characters Grid */}
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-red-500 border-t-transparent"></div>
          </div>
        ) : (
          <>
            <div className="space-y-6 mb-6">
              {characters.map(character => (
                <CharacterCard
                  key={character.id}
                  character={character}
                  onUpdate={() => loadCharacters(pagination.page, search)}
                  onDelete={() => loadCharacters(pagination.page, search)}
                />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="bg-gray-800 rounded-lg p-4 flex items-center justify-between border border-gray-700">
                <div className="text-sm text-gray-300">
                  {pagination.page * 12 + 1}-{Math.min((pagination.page + 1) * 12, pagination.totalElements)} of {pagination.totalElements}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => loadCharacters(pagination.page - 1, search)}
                    disabled={pagination.page === 0}
                    className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => loadCharacters(pagination.page + 1, search)}
                    disabled={pagination.page >= pagination.totalPages - 1}
                    className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Profile Image Modal */}
      {showImageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center p-4 z-50" onClick={() => setShowImageModal(false)}>
          <div className="max-w-2xl max-h-[90vh] relative" onClick={(e) => e.stopPropagation()}>
            <img src={profile.user.avatar} alt={profile.user.userName} className="w-full h-full object-contain rounded-lg" />
            <button
              onClick={() => setShowImageModal(false)}
              className="absolute top-4 right-4 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Followers Modal */}
      {showFollowersModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setShowFollowersModal(false)}>
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md max-h-[80vh] overflow-y-auto scrollbar-hide border border-gray-700" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-white">Followers</h2>
              <button onClick={() => setShowFollowersModal(false)} className="text-gray-400 hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-3">
              {followers.map((follower, index) => (
                <div 
                  key={follower.userId} 
                  className="flex items-center gap-3 p-2 hover:bg-gray-700 rounded cursor-pointer transition-all duration-200 hover:scale-[1.02] animate-slide-up"
                  style={{animationDelay: `${index * 100}ms`}}
                  onClick={() => {
                    setShowFollowersModal(false);
                    navigate(`/profile/${follower.userName}`);
                  }}
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center overflow-hidden">
                    {follower.avatar ? (
                      <img src={follower.avatar} alt={follower.userName} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white font-bold">{follower.userName.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div>
                    <p className="text-white font-medium">{follower.userName}</p>
                    <p className="text-gray-400 text-sm">{follower.userEmail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Following Modal */}
      {showFollowingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setShowFollowingModal(false)}>
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md max-h-[80vh] overflow-y-auto scrollbar-hide border border-gray-700" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-white">Following</h2>
              <button onClick={() => setShowFollowingModal(false)} className="text-gray-400 hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-3">
              {followingUsers.map((user, index) => (
                <div 
                  key={user.userId} 
                  className="flex items-center gap-3 p-2 hover:bg-gray-700 rounded cursor-pointer transition-all duration-200 hover:scale-[1.02] animate-slide-up"
                  style={{animationDelay: `${index * 100}ms`}}
                  onClick={() => {
                    setShowFollowingModal(false);
                    navigate(`/profile/${user.userName}`);
                  }}
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.userName} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white font-bold">{user.userName.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div>
                    <p className="text-white font-medium">{user.userName}</p>
                    <p className="text-gray-400 text-sm">{user.userEmail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md border border-gray-700">
            <h2 className="text-xl font-bold text-white mb-4">Edit Profile</h2>
            <form onSubmit={async (e) => {
              e.preventDefault();
              try {
                await userAPI.updateProfile(editForm);
                await refreshUser();
                setProfile(prev => ({
                  ...prev,
                  user: { ...prev.user, avatar: editForm.profilePic, bio: editForm.bio }
                }));
                setShowEditModal(false);
                showToast('Profile updated successfully!', 'success');
              } catch (error) {
                showToast('Failed to update profile', 'error');
              }
            }}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">Profile Picture URL</label>
                <input
                  type="url"
                  value={editForm.profilePic}
                  onChange={(e) => setEditForm(prev => ({ ...prev, profilePic: e.target.value }))}
                  className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-2">Bio</label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                  className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  rows="3"
                  placeholder="Tell us about yourself..."
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 bg-gray-700 text-white py-2 rounded-lg hover:bg-gray-600 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* Chat Modal */}
      {showChatModal && (
        <ChatModal
          targetUser={profile.user}
          onClose={() => setShowChatModal(false)}
        />
      )}
    </div>
  );
};

export default Profile;