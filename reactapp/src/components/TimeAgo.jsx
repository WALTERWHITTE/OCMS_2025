import React from 'react';

const TimeAgo = ({ dateString, updatedAt, className = "" }) => {
  if (!dateString) return <span className={className}>now</span>;

  // Parse date and add 5h 30m offset to correct timezone difference
  const createdDate = new Date(dateString);
  // Add 5 hours 30 minutes (5.5 * 60 * 60 * 1000 ms) to correct the timezone offset
  createdDate.setTime(createdDate.getTime() + (5.5 * 60 * 60 * 1000));
  const now = new Date();
  
  // Calculate difference in milliseconds
  const diffMs = now.getTime() - createdDate.getTime();
  
  // Convert to different units
  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  // Determine display text
  let timeAgo;
  if (seconds < 60) {
    timeAgo = 'now';
  } else if (minutes < 60) {
    timeAgo = `${minutes}m`;
  } else if (hours < 24) {
    timeAgo = `${hours}h`;
  } else if (days < 7) {
    timeAgo = `${days}d`;
  } else {
    timeAgo = createdDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  }

  // Full timestamp for tooltip
  const fullTimestamp = createdDate.toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short'
  });

  // Check if edited (updatedAt exists and is different from createdAt)
  const isEdited = updatedAt && new Date(updatedAt).getTime() !== new Date(dateString).getTime();
  
  return (
    <span 
      className={className}
      title={`Created on ${fullTimestamp}${isEdited ? ' (edited)' : ''}`}
    >
      {isEdited ? 'edited ' : ''}{timeAgo}
    </span>
  );
};

export default TimeAgo;