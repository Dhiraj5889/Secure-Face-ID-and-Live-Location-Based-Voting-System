


// import React, { useState, useEffect } from 'react';
// import { Link, useNavigate, useLocation } from 'react-router-dom';
// import { useAuth } from '../contexts/AuthContext';
// import FaceCapture from '../components/FaceCapture';
// import Notification from '../components/Notification';

// const Login = () => {
//   const [userType, setUserType] = useState('voter');
//   const [formData, setFormData] = useState({
//     voterId: '',
//     username: '',
//     password: '',
//     faceData: null
//   });
//   const [showPassword, setShowPassword] = useState(false);
//   const [errors, setErrors] = useState({});
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [generalError, setGeneralError] = useState('');

//   const { login, isAuthenticated, userType: currentUserType } = useAuth();
//   const navigate = useNavigate();
//   const location = useLocation();

//   const from = location.state?.from?.pathname || (currentUserType === 'admin' ? '/admin' : '/dashboard');

//   useEffect(() => {
//     if (isAuthenticated) {
//       navigate(from, { replace: true });
//     }
//   }, [isAuthenticated, navigate, from]);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
    
//     if (errors[name]) {
//       setErrors(prev => ({
//         ...prev,
//         [name]: ''
//       }));
//     }
//     if (generalError) {
//       setGeneralError('');
//     }
//   };

//   const handleFaceCapture = (faceData) => {
//     setFormData(prev => ({
//       ...prev,
//       faceData
//     }));
//   };

//   const handleFaceError = (error) => {
//     setErrors(prev => ({ ...prev, face: 'Camera permission denied or unavailable.' }));
//   };

//   const validateForm = () => {
//     const newErrors = {};

//     if (userType === 'voter') {
//       if (!formData.voterId.trim()) {
//         newErrors.voterId = 'Voter ID is required';
//       }
//       if (!formData.faceData) {
//         newErrors.face = 'Face capture is required';
//       }
//     } else {
//       if (!formData.username.trim()) {
//         newErrors.username = 'Username is required';
//       }
//       if (!formData.password.trim()) {
//         newErrors.password = 'Password is required';
//       }
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
    
//     if (!validateForm()) {
//       return;
//     }

//     setIsSubmitting(true);
//     setErrors({});
//     setGeneralError('');

//     try {
//       const credentials = userType === 'voter' 
//         ? {
//             voterId: formData.voterId.trim(),
//             faceData: formData.faceData
//           }
//         : {
//             username: formData.username,
//             password: formData.password
//           };

//       const result = await login(credentials, userType);
      
//       if (result.success) {
//         navigate(from, { replace: true });
//       } else {
//         const message = (result.error || '').toLowerCase();
//         const fieldErrors = {};
//         if (userType === 'voter') {
//           if (message.includes('voter') || message.includes('id')) {
//             fieldErrors.voterId = 'Voter ID invalid';
//           }
//           if (message.includes('face')) {
//             fieldErrors.face = 'Face verification failed. Try again.';
//           }
//         } else {
//           if (message.includes('username')) {
//             fieldErrors.username = 'Username not found';
//           }
//           if (message.includes('password')) {
//             fieldErrors.password = 'Invalid password';
//           }
//         }
//         setErrors(fieldErrors);
//         if (Object.keys(fieldErrors).length === 0) {
//           setGeneralError(result.error || 'Login failed');
//         }
//       }
//     } catch (error) {
//       setGeneralError('Login failed. Please try again.');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const resetForm = () => {
//     setFormData({
//       voterId: '',
//       username: '',
//       password: '',
//       faceData: null
//     });
//     setErrors({});
//   };

//   return (
//     <div className="eci-login-page">
//       <div className="eci-container">
//         <div className="eci-login-grid">
//           {/* Left: ECI Branding */}
//           <div className="eci-login-branding">
//             <div className="eci-brand-card">
//               <div className="eci-brand-header">
//                 <div className="eci-brand-logo">🏛️</div>
//                 <h1>Digital secure voting platform</h1>
//                 <p>Secure Digital Voting Platform</p>
//               </div>
              
//               <div className="eci-features-list">
//                 <div className="eci-feature-item">
//                   <span className="eci-feature-icon">🔒</span>
//                   <div>
//                     <h4>Secure Authentication</h4>
//                     <p>Face ID and biometric verification</p>
//                   </div>
//                 </div>
//                 <div className="eci-feature-item">
//                   <span className="eci-feature-icon">⚡</span>
//                   <div>
//                     <h4>Real-time Voting</h4>
//                     <p>Instant vote casting and verification</p>
//                   </div>
//                 </div>
//                 <div className="eci-feature-item">
//                   <span className="eci-feature-icon">🛡️</span>
//                   <div>
//                     <h4>Military-grade Security</h4>
//                     <p>End-to-end encryption and audit trails</p>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Right: Login Form */}
//           <div className="eci-login-form-container">
//             <div className="eci-login-card">
//               {generalError && (
//                 <div className="eci-alert eci-alert-error">
//                   {generalError}
//                 </div>
//               )}

//               {/* User Type Toggle */}
//               <div className="eci-user-type-toggle">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setUserType('voter');
//                     resetForm();
//                   }}
//                   className={`eci-toggle-btn ${userType === 'voter' ? 'active' : ''}`}
//                 >
//                   <span className="eci-toggle-icon">👤</span>
//                   Voter Login
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setUserType('admin');
//                     resetForm();
//                   }}
//                   className={`eci-toggle-btn ${userType === 'admin' ? 'active' : ''}`}
//                 >
//                   <span className="eci-toggle-icon">🔧</span>
//                   Admin Login
//                 </button>
//               </div>

//               <form onSubmit={handleSubmit} className="eci-login-form">
//                 {userType === 'voter' ? (
//                   <>
//                     <div className="eci-form-group">
//                       <label htmlFor="voterId" className="eci-form-label">
//                         Voter ID
//                       </label>
//                       <input
//                         id="voterId"
//                         name="voterId"
//                         type="text"
//                         value={formData.voterId}
//                         onChange={handleInputChange}
//                         className={`eci-form-input ${errors.voterId ? 'error' : ''}`}
//                         placeholder="Enter your Voter ID number"
//                       />
//                       {errors.voterId && (
//                         <span className="eci-error-text">{errors.voterId}</span>
//                       )}
//                     </div>

//                     <div className="eci-form-group">
//                       <label className="eci-form-label">Face ID Verification</label>
//                       <FaceCapture 
//                         onCapture={handleFaceCapture} 
//                         onError={handleFaceError} 
//                         disabled={!formData.voterId.trim()} 
//                       />
//                       {errors.face && (
//                         <span className="eci-error-text">{errors.face}</span>
//                       )}
//                     </div>
//                   </>
//                 ) : (
//                   <>
//                     <div className="eci-form-group">
//                       <label htmlFor="username" className="eci-form-label">
//                         Username
//                       </label>
//                       <input
//                         id="username"
//                         name="username"
//                         type="text"
//                         value={formData.username}
//                         onChange={handleInputChange}
//                         className={`eci-form-input ${errors.username ? 'error' : ''}`}
//                         placeholder="Enter admin username"
//                       />
//                       {errors.username && (
//                         <span className="eci-error-text">{errors.username}</span>
//                       )}
//                     </div>

//                     <div className="eci-form-group">
//                       <label htmlFor="password" className="eci-form-label">
//                         Password
//                       </label>
//                       <div className="eci-password-input">
//                         <input
//                           id="password"
//                           name="password"
//                           type={showPassword ? 'text' : 'password'}
//                           value={formData.password}
//                           onChange={handleInputChange}
//                           className={`eci-form-input ${errors.password ? 'error' : ''}`}
//                           placeholder="Enter your password"
//                         />
//                         <button
//                           type="button"
//                           onClick={() => setShowPassword(!showPassword)}
//                           className="eci-password-toggle"
//                         >
//                           {showPassword ? '🙈' : '👁️'}
//                         </button>
//                       </div>
//                       {errors.password && (
//                         <span className="eci-error-text">{errors.password}</span>
//                       )}
//                     </div>
//                   </>
//                 )}

//                 <button
//                   type="submit"
//                   disabled={isSubmitting}
//                   className="eci-btn eci-btn-primary eci-btn-login"
//                 >
//                   {isSubmitting ? (
//                     <>
//                       <span className="eci-spinner"></span>
//                       Signing In...
//                     </>
//                   ) : (
//                     <>
//                       {userType === 'voter' ? '🔐 Voter Login' : '🔧 Admin Login'}
//                     </>
//                   )}
//                 </button>
//               </form>

//               <div className="eci-login-links">
//                 <p>
//                   Don't have an account?{' '}
//                   <Link to="/register" className="eci-link">
//                     Register as Voter
//                   </Link>
//                 </p>
//                 <p>
//                   <Link to="/" className="eci-link">
//                     ← Back to Homepage
//                   </Link>
//                 </p>
//               </div>

//               <div className="eci-security-notice">
//                 <span className="eci-security-icon">🛡️</span>
//                 <span>Your login is secured with end-to-end encryption</span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Login;




import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import FaceCapture from '../components/FaceCapture';
import Notification from '../components/Notification';
import LoadingSpinner from '../components/LoadingSpinner';

const Login = () => {
  const [userType, setUserType] = useState('voter');
  const [formData, setFormData] = useState({
    voterId: '',
    username: '',
    password: '',
    faceData: null
  });
  const [locationState, setLocationState] = useState({ lat: null, lng: null, accuracy: null, source: 'gps' });
  const [locationAddress, setLocationAddress] = useState(null);
  const [locationStatus, setLocationStatus] = useState({ permission: 'prompt', error: '' });
  const [ownTracks, setOwnTracks] = useState({ lat: null, lng: null, accuracy: null, source: 'owntracks', age: null, deviceId: null, address: null });
  const [ownTracksStatus, setOwnTracksStatus] = useState({ loading: false, error: '', lastFetched: null });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState('');

  const { login, isAuthenticated, userType: currentUserType } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || (currentUserType === 'admin' ? '/admin' : '/dashboard');

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Live location watch for login display and backend validation
  useEffect(() => {
    let watchId = null;
    if ('geolocation' in navigator) {
      try {
        setLocationStatus(prev => ({ ...prev, permission: 'requesting', error: '' }));
        watchId = navigator.geolocation.watchPosition(
          (pos) => {
            const { latitude, longitude, accuracy } = pos.coords;
            setLocationState({ lat: latitude, lng: longitude, accuracy, source: 'gps' });
            setLocationStatus(prev => ({ ...prev, permission: 'granted', error: '' }));
          },
          (err) => {
            setLocationStatus({ permission: 'denied', error: err.message || 'Location access denied' });
          },
          { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
        );
      } catch (e) {
        setLocationStatus({ permission: 'denied', error: 'Unable to access geolocation' });
      }
    } else {
      setLocationStatus({ permission: 'unsupported', error: 'Geolocation not supported' });
    }
    return () => {
      if (watchId !== null && navigator.geolocation && navigator.geolocation.clearWatch) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []);

  // Reverse geocode browser GPS if OwnTracks not available
  useEffect(() => {
    const doReverse = async () => {
      if (!ownTracks.lat && locationState.lat && locationState.lng) {
        try {
          setLocationAddress(null);
          const res = await fetch('/api/location/reverse-geocode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lat: locationState.lat, lng: locationState.lng })
          });
          if (res.ok) {
            const data = await res.json();
            setLocationAddress(data?.data?.address || null);
          }
        } catch (_) {
          // ignore
        }
      }
    };
    doReverse();
  }, [ownTracks.lat, locationState.lat, locationState.lng]);

  // Poll OwnTracks latest location with debounce to avoid rate limiting
  useEffect(() => {
    let intervalId = null;
    let typingTimer = null;

    const fetchLatestLocation = async () => {
      try {
        setOwnTracksStatus(prev => ({ ...prev, loading: true, error: '' }));
        const res = await fetch('/api/location/latest');
        if (res.ok) {
          const data = await res.json();
          const loc = data?.data;
          if (loc) {
            setOwnTracks({
              lat: loc.location?.lat ?? null,
              lng: loc.location?.lng ?? null,
              accuracy: loc.location?.accuracy ?? null,
              source: loc.source || 'owntracks',
              age: loc.timestamp ? Math.round((Date.now() - new Date(loc.timestamp).getTime()) / 60000) : null,
              deviceId: loc.deviceId || null,
              address: loc.address || null
            });
            setOwnTracksStatus({ loading: false, error: '', lastFetched: new Date().toISOString() });
          } else {
            setOwnTracksStatus({ loading: false, error: 'No OwnTracks data yet', lastFetched: new Date().toISOString() });
          }
        } else {
          setOwnTracksStatus({ loading: false, error: 'OwnTracks fetch failed', lastFetched: new Date().toISOString() });
        }
      } catch (e) {
        setOwnTracksStatus({ loading: false, error: 'OwnTracks request error', lastFetched: new Date().toISOString() });
      }
    };

    const startPolling = () => {
      // Fetch once after user stops typing
      typingTimer = setTimeout(() => {
        fetchLatestLocation();
        // Slow polling to avoid 429
        intervalId = setInterval(fetchLatestLocation, 15000);
      }, 800);
    };

    if (userType === 'voter' && formData.voterId.trim()) {
      startPolling();
    }

    return () => {
      if (typingTimer) clearTimeout(typingTimer);
      if (intervalId) clearInterval(intervalId);
    };
  }, [userType, formData.voterId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    if (generalError) {
      setGeneralError('');
    }
  };

  const handleFaceCapture = (faceData) => {
    setFormData(prev => ({
      ...prev,
      faceData
    }));
  };

  const handleFaceError = (error) => {
    setErrors(prev => ({ ...prev, face: 'Camera permission denied or unavailable.' }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (userType === 'voter') {
      if (!formData.voterId.trim()) {
        newErrors.voterId = 'Voter ID is required';
      }
      if (!formData.faceData) {
        newErrors.face = 'Face capture is required';
      }
    } else {
      if (!formData.username.trim()) {
        newErrors.username = 'Username is required';
      }
      if (!formData.password.trim()) {
        newErrors.password = 'Password is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    setGeneralError('');

    try {
      const credentials = userType === 'voter' 
        ? {
            voterId: formData.voterId.trim(),
            faceData: formData.faceData,
            // Prefer OwnTracks location if available and recent; else include browser geolocation
            location: (ownTracks.lat && ownTracks.lng) ? {
              lat: ownTracks.lat,
              lng: ownTracks.lng,
              accuracy: ownTracks.accuracy,
              source: ownTracks.source
            } : (locationState.lat && locationState.lng) ? {
              lat: locationState.lat,
              lng: locationState.lng,
              accuracy: locationState.accuracy,
              source: locationState.source
            } : undefined
          }
        : {
            username: formData.username,
            password: formData.password
          };

      const result = await login(credentials, userType);
      
      if (result.success) {
        navigate(from, { replace: true });
      } else {
        const message = (result.error || '').toLowerCase();
        const fieldErrors = {};
        if (userType === 'voter') {
          if (message.includes('voter') || message.includes('id')) {
            fieldErrors.voterId = 'Voter ID invalid';
          }
          if (message.includes('face')) {
            fieldErrors.face = 'Face verification failed. Try again.';
          }
        } else {
          if (message.includes('username')) {
            fieldErrors.username = 'Username not found';
          }
          if (message.includes('password')) {
            fieldErrors.password = 'Invalid password';
          }
        }
        setErrors(fieldErrors);
        if (Object.keys(fieldErrors).length === 0) {
          setGeneralError(result.error || 'Login failed');
        }
      }
    } catch (error) {
      setGeneralError('Login failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      voterId: '',
      username: '',
      password: '',
      faceData: null
    });
    setErrors({});
  };

  return (
    <div className="eci-auth-container">
      <div className="eci-auth-header">
        <div className="eci-auth-badge">Secure Voter Authentication</div>
        <h1 className="eci-auth-title">Access Your Voting Account</h1>
        <p className="eci-auth-subtitle">
          Secure login with Face ID verification for Digital secure voting platform
        </p>
      </div>

      <div className="eci-auth-card">
        {generalError && (
          <Notification
            type="error"
            title="Login Error"
            message={generalError}
            duration={6000}
            onClose={() => setGeneralError('')}
          />
        )}

        {/* User Type Toggle */}
        <div className="eci-user-type-toggle">
          <button
            type="button"
            onClick={() => {
              setUserType('voter');
              resetForm();
            }}
            className={`eci-toggle-btn ${userType === 'voter' ? 'eci-toggle-active' : ''}`}
          >
            <span className="eci-toggle-icon">👤</span>
            Voter Login
          </button>
          <button
            type="button"
            onClick={() => {
              setUserType('admin');
              resetForm();
            }}
            className={`eci-toggle-btn ${userType === 'admin' ? 'eci-toggle-active' : ''}`}
          >
            <span className="eci-toggle-icon">🔧</span>
            Admin Login
          </button>
        </div>

        <form onSubmit={handleSubmit} className="eci-auth-form">
          {userType === 'voter' ? (
            <>
              <div className="eci-form-group">
                <label className="eci-form-label">Voter ID *</label>
                <input
                  name="voterId"
                  type="text"
                  value={formData.voterId}
                  onChange={handleInputChange}
                  className={`eci-form-input ${errors.voterId ? 'eci-input-error' : ''}`}
                  placeholder="Enter your Voter ID number"
                />
                {errors.voterId && <span className="eci-form-error">🆔 {errors.voterId}</span>}
              </div>

              <div className="eci-form-group">
                <label className="eci-form-label">Face ID Verification *</label>
                <div className="eci-face-capture-section">
                  <FaceCapture 
                    onCapture={handleFaceCapture} 
                    onError={handleFaceError}
                    disabled={!formData.voterId.trim()}
                  />
                  {formData.faceData && (
                    <div className="eci-face-preview">
                      <img src={formData.faceData} alt="Face preview" />
                      <span className="eci-face-captured">Face captured successfully ✓</span>
                    </div>
                  )}
                </div>
                {errors.face && <span className="eci-form-error">📷 {errors.face}</span>}
              </div>

              {/* Live Location Display (OwnTracks preferred) */}
              <div className="eci-form-group">
                <label className="eci-form-label">Live Location</label>
                <div className="eci-location-panel">
                  {/* OwnTracks status */}
                  {userType === 'voter' && ownTracks.lat && ownTracks.lng ? (
                    <div className="eci-location-values">
                      <div>📡 Source: OwnTracks{typeof ownTracks.age === 'number' ? ` (${ownTracks.age}m ago)` : ''}</div>
                      {ownTracks.address ? (
                        <div>🏠 Address: {ownTracks.address}</div>
                      ) : (
                        <>
                          <div>📍 Lat: {ownTracks.lat.toFixed(6)}</div>
                          <div>📍 Lng: {ownTracks.lng.toFixed(6)}</div>
                        </>
                      )}
                      {typeof ownTracks.accuracy === 'number' && (
                        <div>🎯 Accuracy: ~{Math.round(ownTracks.accuracy)}m</div>
                      )}
                    </div>
                  ) : null}

                  {/* Browser geolocation fallback UI */}
                  {!ownTracks.lat && locationStatus.permission === 'unsupported' && (
                    <div className="eci-form-helper">🌐 Geolocation not supported by this browser.</div>
                  )}
                  {!ownTracks.lat && locationStatus.permission === 'requesting' && (
                    <div className="eci-form-helper">📡 Requesting location…</div>
                  )}
                  {!ownTracks.lat && locationStatus.permission === 'denied' && (
                    <div className="eci-form-error">🚫 {locationStatus.error || 'Location permission denied'}</div>
                  )}
                  {!ownTracks.lat && locationStatus.permission === 'granted' && locationState.lat && locationState.lng ? (
                    <div className="eci-location-values">
                      {locationAddress ? (
                        <div>🏠 Address: {locationAddress}</div>
                      ) : (
                        <>
                          <div>📍 Lat: {locationState.lat.toFixed(6)}</div>
                          <div>📍 Lng: {locationState.lng.toFixed(6)}</div>
                        </>
                      )}
                      {typeof locationState.accuracy === 'number' && (
                        <div>🎯 Accuracy: ~{Math.round(locationState.accuracy)}m</div>
                      )}
                    </div>
                  ) : null}
                  <div className="eci-form-helper">Your approximate location is sent securely for fraud prevention.</div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="eci-form-group">
                <label className="eci-form-label">Admin Username *</label>
                <input
                  name="username"
                  type="text"
                  value={formData.username}
                  onChange={handleInputChange}
                  className={`eci-form-input ${errors.username ? 'eci-input-error' : ''}`}
                  placeholder="Enter admin username"
                />
                {errors.username && <span className="eci-form-error">👤 {errors.username}</span>}
              </div>

              <div className="eci-form-group">
                <label className="eci-form-label">Password *</label>
                <div className="eci-password-input">
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleInputChange}
                    className={`eci-form-input ${errors.password ? 'eci-input-error' : ''}`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="eci-password-toggle"
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                {errors.password && <span className="eci-form-error">🔒 {errors.password}</span>}
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={isSubmitting || (userType === 'voter' && !formData.faceData)}
            className="eci-btn eci-btn-primary eci-btn-lg eci-auth-submit"
          >
            {isSubmitting ? (
              <LoadingSpinner size="small" text="Signing In..." />
            ) : userType === 'voter' ? (
              '🔐 Voter Login'
            ) : (
              '🔧 Admin Login'
            )}
          </button>
        </form>

        <div className="eci-auth-links">
          <p>
            Don't have an account? <Link to="/register" className="eci-auth-link">Register as Voter</Link>
          </p>
          <p>
            <Link to="/" className="eci-auth-link">← Back to Home</Link>
          </p>
        </div>

        <div className="eci-privacy-notice">
          <span>🔒 Your face data is stored as an embedding only (no raw image)</span>
        </div>
      </div>
    </div>
  );
};

export default Login;




