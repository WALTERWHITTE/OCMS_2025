import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-black text-white py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-red-500 mb-4">AnimeHub</h3>
            <p className="text-gray-300">Your ultimate destination for anime character discovery and management.</p>
          </div>
          <div>
            <h4 className="text-md font-medium mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-300">
              <li><a href="/characters" className="hover:text-red-500 transition-colors">Characters</a></li>
              <li><a href="/login" className="hover:text-red-500 transition-colors">Login</a></li>
              <li><a href="/register" className="hover:text-red-500 transition-colors">Register</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-md font-medium mb-4">Contact</h4>
            <p className="text-gray-300">Email: animehub@gmail.com</p>
            <p className="text-gray-300">Phone: +91 9876543210</p>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2025 AnimalHub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;