import React, { useState, useEffect } from 'react';
import axios from 'axios';

const LiveLocation = () => {
  const [locationData, setLocationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  // Fetch latest location data
  const fetchLatestLocation = async () => {
    try {
      const response = await axios.get('/api/location/latest');
      if (response.data.success) {
        setLocationData(response.data.data);
        setLastUpdate(new Date());
        setError(null);
      } else {
        setError(response.data.message || 'Failed to fetch location data');
      }
    } catch (err) {
      console.error('Error fetching location:', err);
      setError('Unable to connect to location service');
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch and set up polling
  useEffect(() => {
    fetchLatestLocation();
    
    // Poll every 5 seconds for updates
    const interval = setInterval(fetchLatestLocation, 5000);
    
    return () => clearInterval(interval);
  }, []);

  // Format timestamp for display
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="eci-live-location">
        <div className="eci-location-header">
          <h3 className="eci-location-title">📍 Live Location</h3>
          <div className="eci-location-status">
            <div className="eci-status-indicator loading"></div>
            <span>Loading...</span>
          </div>
        </div>
        <div className="eci-location-content">
          <div className="eci-location-loading">
            <div className="eci-spinner"></div>
            <span>Fetching location data...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="eci-live-location">
        <div className="eci-location-header">
          <h3 className="eci-location-title">📍 Live Location</h3>
          <div className="eci-location-status">
            <div className="eci-status-indicator error"></div>
            <span>Error</span>
          </div>
        </div>
        <div className="eci-location-content">
          <div className="eci-location-error">
            <div className="eci-error-icon">⚠️</div>
            <p className="eci-error-message">{error}</p>
            <button 
              className="eci-btn eci-btn-outline eci-btn-sm"
              onClick={fetchLatestLocation}
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!locationData) {
    return (
      <div className="eci-live-location">
        <div className="eci-location-header">
          <h3 className="eci-location-title">📍 Live Location</h3>
          <div className="eci-location-status">
            <div className="eci-status-indicator offline"></div>
            <span>No Data</span>
          </div>
        </div>
        <div className="eci-location-content">
          <div className="eci-location-empty">
            <div className="eci-empty-icon">📍</div>
            <p className="eci-empty-message">No location data available</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="eci-live-location">
      <div className="eci-location-header">
        <h3 className="eci-location-title">📍 Live Location</h3>
        <div className="eci-location-status">
          <div className="eci-status-indicator online"></div>
          <span>Live</span>
        </div>
      </div>
      
      <div className="eci-location-content">
        <div className="eci-location-details">
          <div className="eci-location-item">
            <div className="eci-location-label">🏠 Address:</div>
            <div className="eci-location-value">
              {locationData.address || `${locationData.lat.toFixed(6)}, ${locationData.lon.toFixed(6)}`}
            </div>
          </div>
          
          <div className="eci-location-item">
            <div className="eci-location-label">🎯 Accuracy:</div>
            <div className="eci-location-value">
              ~{Math.round(locationData.acc)}m
            </div>
          </div>
          
          <div className="eci-location-item">
            <div className="eci-location-label">📱 Device:</div>
            <div className="eci-location-value">
              {locationData.deviceId || 'Unknown'}
            </div>
          </div>
          
          <div className="eci-location-item">
            <div className="eci-location-label">👤 User:</div>
            <div className="eci-location-value">
              {locationData.userId || 'Anonymous'}
            </div>
          </div>
          
          <div className="eci-location-item">
            <div className="eci-location-label">🕒 Last Updated:</div>
            <div className="eci-location-value">
              {formatTimestamp(locationData.timestamp)}
            </div>
          </div>
        </div>
        
        <div className="eci-location-actions">
          <button 
            className="eci-btn eci-btn-outline eci-btn-sm"
            onClick={fetchLatestLocation}
            title="Refresh location data"
          >
            <span className="eci-btn-icon">🔄</span>
            Refresh
          </button>
          
          <a
            href={`https://www.google.com/maps?q=${locationData.lat},${locationData.lon}`}
            target="_blank"
            rel="noopener noreferrer"
            className="eci-btn eci-btn-primary eci-btn-sm"
            title="Open in Google Maps"
          >
            <span className="eci-btn-icon">🗺️</span>
            View Map
          </a>
        </div>
      </div>
    </div>
  );
};

export default LiveLocation;
