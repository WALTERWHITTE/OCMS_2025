import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export { AuthContext };

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (token, userData, password = null) => {
    localStorage.setItem('token', token);
    setToken(token);
    
    // Fetch full user profile including avatar
    try {
      const profileResponse = await fetch(`/api/users/profile/${userData.userName}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        const fullUserData = { ...userData, ...profileData.user, password };
        localStorage.setItem('user', JSON.stringify(fullUserData));
        setUser(fullUserData);
      } else {
        const userWithPassword = { ...userData, password };
        localStorage.setItem('user', JSON.stringify(userWithPassword));
        setUser(userData);
      }
    } catch (error) {
      const userWithPassword = { ...userData, password };
      localStorage.setItem('user', JSON.stringify(userWithPassword));
      setUser(userData);
    }
  };

  const refreshToken = async () => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        const response = await fetch('/api/users/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userName: user.userName,
            password: user.password
          })
        });
        
        if (response.ok) {
          const data = await response.json();
          localStorage.setItem('token', data.token);
          setToken(data.token);
          
          // Fetch updated user profile
          const profileResponse = await fetch(`/api/users/profile/${user.userName}`, {
            headers: { 'Authorization': `Bearer ${data.token}` }
          });
          if (profileResponse.ok) {
            const profileData = await profileResponse.json();
            const updatedUser = { ...user, ...profileData.user, role: data.role || profileData.role };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);
          }
          
          return data.token;
        }
      }
      throw new Error('Token refresh failed');
    } catch (error) {
      logout();
      window.location.reload();
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (user && token) {
      try {
        const profileResponse = await fetch(`/api/users/profile/${user.userName}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          const updatedUser = { ...user, ...profileData.user };
          localStorage.setItem('user', JSON.stringify(updatedUser));
          setUser(updatedUser);
        }
      } catch (error) {
        console.error('Failed to refresh user data');
      }
    }
  };

  const value = {
    user,
    token,
    login,
    logout,
    refreshToken,
    refreshUser,
    isAuthenticated: !!token,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};