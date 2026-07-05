import React, { useState, useEffect } from 'react';
import TimeAgo from './TimeAgo';
import { showToast } from '../utils/toast';

const CharacterImageModal = ({ character, onClose, onLike, liked, likeCount }) => {
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);

  useEffect(() => {
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const handleImageLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.target;
    setImageDimensions({ width: naturalWidth, height: naturalHeight });
    setImageLoaded(true);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const getModalSize = () => {
    if (!imageLoaded || !character.imageUrl) {
      return 'max-w-2xl';
    }

    const aspectRatio = imageDimensions.width / imageDimensions.height;
    
    if (aspectRatio > 1.5) {
      // Wide image
      return 'max-w-4xl';
    } else if (aspectRatio < 0.7) {
      // Tall image
      return 'max-w-lg';
    } else {
      // Square-ish image
      return 'max-w-2xl';
    }
  };

  const getImageContainerClass = () => {
    if (!imageLoaded || !character.imageUrl) {
      return 'w-full h-80 sm:h-96';
    }

    const aspectRatio = imageDimensions.width / imageDimensions.height;
    
    if (aspectRatio > 1.5) {
      // Wide image
      return 'w-full h-64 sm:h-80';
    } else if (aspectRatio < 0.7) {
      // Tall image
      return 'w-full h-96 sm:h-[32rem]';
    } else {
      // Square-ish image
      return 'w-full h-80 sm:h-96';
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center p-4 z-50 animate-fadeIn"
      onClick={handleBackdropClick}
    >
      <div className={`bg-gray-800 rounded-2xl shadow-2xl ${getModalSize()} w-full max-h-[90vh] scrollbar-hide overflow-y-auto border border-gray-700`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center text-white font-bold">
              {character.creator?.userName?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div>
              <a href={`/profile/${character.creator?.userName}`} className="font-semibold text-white hover:text-red-300 transition-colors">
                @{character.creator?.userName || 'anonymous'}
              </a>
              <br />
              <TimeAgo 
                dateString={character.createdAt} 
                updatedAt={character.updatedAt}
                className="text-gray-400 text-sm"
              />
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Image */}
        <div className="p-6">
          <div className={`${getImageContainerClass()} bg-gradient-to-br from-red-900 to-red-700 rounded-lg mb-4 flex items-center justify-center overflow-hidden`}>
            {character.imageUrl ? (
              <img 
                src={character.imageUrl} 
                alt={character.characterName}
                className="w-full h-full object-contain rounded-lg"
                onLoad={handleImageLoad}
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
            ) : null}
            <div className={`text-center ${character.imageUrl ? 'hidden' : 'flex'} flex-col items-center justify-center w-full h-full`}>
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-3">
                <span className="text-4xl font-bold text-white">{character.characterName?.charAt(0)?.toUpperCase()}</span>
              </div>
              <p className="text-white/80 text-sm">No image available</p>
            </div>
          </div>

          {/* Character Info */}
          <div className="text-center mb-4">
            <h2 className="text-2xl font-bold text-white mb-2">{character.characterName}</h2>
            <p className="text-red-200 text-lg mb-4">{character.animeSeries}</p>
            
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center py-3 bg-gray-700/50 rounded-lg">
                <div className="text-lg font-bold text-white">{character.age}</div>
                <div className="text-sm text-gray-400">Age</div>
              </div>
              <div className="text-center py-3 bg-gray-700/50 rounded-lg">
                <div className="text-lg font-bold text-white">{character.powerLevel?.toLocaleString()}</div>
                <div className="text-sm text-gray-400">Power</div>
              </div>
              <div className="text-center py-3 bg-gray-700/50 rounded-lg">
                <div className="text-sm font-bold text-white truncate">{character.role}</div>
                <div className="text-sm text-gray-400">Role</div>
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-center gap-6 pt-4 border-t border-gray-700">
            <button 
              onClick={onLike}
              className={`flex items-center gap-2 text-sm font-medium ${liked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'} transition-all hover:scale-110`}
            >
              <svg className="w-6 h-6" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {likeCount}
            </button>
            <div className="relative">
              <button 
                onClick={() => setShowShareMenu(!showShareMenu)}
                className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-red-500 transition-all hover:scale-110"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12 c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                </svg>
                Share
              </button>
              
              {showShareMenu && (
                <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-700 rounded-lg shadow-lg p-2 min-w-48">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(character.imageUrl || 'No image available').then(() => {
                        showToast('Image link copied!', 'success');
                        setShowShareMenu(false);
                      });
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-white hover:bg-gray-600 rounded"
                  >
                    Copy Image Link
                  </button>
                  <button
                    onClick={() => {
                      const text = `Check out ${character.characterName} from ${character.animeSeries}! ${character.imageUrl || ''}`;
                      navigator.clipboard.writeText(text).then(() => {
                        showToast('Share text copied!', 'success');
                        setShowShareMenu(false);
                      });
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-white hover:bg-gray-600 rounded"
                  >
                    Copy Share Text
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CharacterImageModal;