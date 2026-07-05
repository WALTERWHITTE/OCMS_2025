import axios from 'axios';

const API_BASE_URL = '/'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
  },
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Handle connection reset errors silently
    if (error.code === 'ECONNRESET' || error.message?.includes('ECONNRESET')) {
      console.warn('Connection reset, ignoring error');
      return Promise.resolve({ data: null });
    }
    
    if (error.response?.status === 401) {
      // Don't auto-reload on login/register endpoints
      const isAuthEndpoint = error.config?.url?.includes('/api/users/login') || 
                            error.config?.url?.includes('/api/users/register');
      
      if (isAuthEndpoint) {
        return Promise.reject(error);
      }
      
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser);
          const refreshResponse = await api.post('/api/users/login', {
            userName: user.userName,
            password: user.password || 'cached-password'
          });
          
          const newToken = refreshResponse.data.token;
          localStorage.setItem('token', newToken);
          
          // Retry original request with new token
          error.config.headers.Authorization = `Bearer ${newToken}`;
          return api.request(error.config);
        } catch (refreshError) {
          // If refresh fails, logout and reload
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.reload();
        }
      } else {
        window.location.reload();
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (userData) => api.post('/api/users/register', userData),
  login: (credentials) => api.post('/api/users/login', credentials),
  refreshToken: () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      return api.post('/api/users/login', {
        userName: user.userName,
        password: user.password || 'cached-password'
      });
    }
    return Promise.reject('No user data found');
  }
};

export const charactersAPI = {
  getAll: (params = {}) => {
    const { page = 0, size = 12, sortBy = 'id', sortDir = 'asc', search = '', filter = '', followedOnly = false } = params;
    const searchParam = search ? `&search=${encodeURIComponent(search)}` : '';
    const filterParam = filter ? `&filter=${encodeURIComponent(filter)}` : '';
    const followedParam = followedOnly ? '&followedOnly=true' : '';
    return api.get(`/api/characters?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}${searchParam}${filterParam}${followedParam}`);
  },
  getById: (id) => api.get(`/api/characters/${id}`),
  create: (character) => api.post('/api/characters', character),
  getSuggested: () => api.get('/api/users/suggested'),
  update: (id, character) => api.put(`/api/characters/${id}`, character),
  delete: (id) => api.delete(`/api/characters/${id}`),
};

export const followAPI = {
  toggle: (userId) => api.post(`/api/follow/toggle/${userId}`),
  getStatus: (userId) => api.get(`/api/follow/status/${userId}`),
  searchUsers: (query) => api.get(`/api/follow/search?query=${encodeURIComponent(query)}`),
  getFollowers: () => api.get('/api/follow/followers'),
  getFollowing: () => api.get('/api/follow/following'),
};

export const userAPI = {
  getProfile: (userName) => api.get(`/api/users/profile/${encodeURIComponent(userName)}`),
  getUserCharacters: (userName, params = {}) => {
    const { page = 0, size = 12, search = '' } = params;
    const searchParam = search ? `&search=${encodeURIComponent(search)}` : '';
    return api.get(`/api/users/profile/${encodeURIComponent(userName)}/characters?page=${page}&size=${size}${searchParam}`);
  },
  updateProfile: (profileData) => api.put('/api/users/profile', profileData),
  deleteAccount: (userName) => api.delete(`/api/users/delete/${encodeURIComponent(userName)}`),
};

export const likesAPI = {
  toggle: (characterId) => api.post(`/api/likes/toggle/${characterId}`),
  getStatus: (characterId) => api.get(`/api/likes/${characterId}`),
};

export const commentsAPI = {
  getComments: (characterId) => api.get(`/api/comments/character/${characterId}`),
  addComment: (characterId, content) => api.post(`/api/comments/character/${characterId}`, { content }),
  addReply: (commentId, content) => api.post(`/api/comments/reply/${commentId}`, { content }),
  getReplies: (commentId) => api.get(`/api/comments/replies/${commentId}`),
  deleteComment: (commentId) => api.delete(`/api/comments/${commentId}`),
};

export const activityAPI = {
  getUserActivities: (params = {}) => {
    const { page = 0, size = 10 } = params;
    return api.get(`/api/activities?page=${page}&size=${size}`);
  },
};

export default api;