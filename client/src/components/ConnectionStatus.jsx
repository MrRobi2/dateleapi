import React from 'react';
import { useConnectionStatus } from '../hooks/useApi';

export function ConnectionStatus() {
  const { connectionStatus, loading } = useConnectionStatus();

  if (!connectionStatus) {
    return null;
  }

  const isExternal = connectionStatus.source === 'external-api';
  const isConnected = isExternal ? connectionStatus.externalAPI?.connected : true;

  return (
    <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
      <div className="status-indicator"></div>
      <div className="status-info">
        <span className="status-label">
          {isExternal ? '🌐 External API' : '💾 Local Database'}
        </span>
        {isExternal && (
          <span className="status-detail">
            {isConnected ? 'Connected' : 'Disconnected'} - {connectionStatus.externalAPI?.url}
          </span>
        )}
      </div>
    </div>
  );
}
