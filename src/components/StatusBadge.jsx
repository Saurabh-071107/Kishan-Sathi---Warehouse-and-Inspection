import React from 'react';

export default function StatusBadge({ status, type }) {
  const badgeType = type || status?.toLowerCase()?.replace(/\s+/g, '-') || 'pending';
  
  return (
    <span className={`status-badge ${badgeType}`}>
      {status}
    </span>
  );
}
