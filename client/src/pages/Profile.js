// import React, { useEffect, useState } from 'react';
// import { useAuth } from '../contexts/AuthContext';
// import { useNavigate } from 'react-router-dom';

// const Profile = () => {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const [profile, setProfile] = useState({
//     name: '',
//     email: '',
//     phone: '',
//     address: '',
//     voterId: ''
//   });
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);

//   useEffect(() => {
//     if (!user) {
//       navigate('/login');
//       return;
//     }

//     fetchProfile();
//   }, [user, navigate]);

//   const fetchProfile = async () => {
//     try {
//       const response = await fetch('/api/profile', {
//         headers: {
//           'Authorization': `Bearer ${localStorage.getItem('token')}`
//         }
//       });

//       if (response.ok) {
//         const data = await response.json();
//         setProfile(data);
//       } else {
//         // If profile endpoint doesn't exist, use user data
//         setProfile({
//           name: user.name || '',
//           email: user.email || '',
//           phone: user.phone || '',
//           address: user.address || '',
//           voterId: user.voterId || ''
//         });
//       }
//     } catch (error) {
//       console.error('Error fetching profile:', error);
//       // Fallback to user data
//       setProfile({
//         name: user.name || '',
//         email: user.email || '',
//         phone: user.phone || '',
//         address: user.address || '',
//         voterId: user.voterId || ''
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleUpdateProfile = async (e) => {
//     e.preventDefault();
//     setSaving(true);

//     try {
//       const response = await fetch('/api/profile', {
//         method: 'PUT',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${localStorage.getItem('token')}`
//         },
//         body: JSON.stringify(profile)
//       });

//       if (response.ok) {
//         alert('Profile updated successfully!');
//       } else {
//         const error = await response.json();
//         alert(`Error: ${error.message}`);
//       }
//     } catch (error) {
//       console.error('Error updating profile:', error);
//       alert('Error updating profile. Please try again.');
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleLogout = () => {
//     logout();
//     navigate('/');
//   };

//   if (loading) {
//     return (
//       <div className="container">
//         <div className="text-center">
//           <div className="spinner-border" role="status">
//             <span className="visually-hidden">Loading...</span>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="container mt-4">
//       <div className="row justify-content-center">
//         <div className="col-md-8">
//           <div className="card">
//             <div className="card-header">
//               <h4>Profile Settings</h4>
//             </div>
//             <div className="card-body">
//               <form onSubmit={handleUpdateProfile}>
//                 <div className="row">
//                   <div className="col-md-6">
//                     <div className="mb-3">
//                       <label className="form-label">Full Name</label>
//                       <input
//                         type="text"
//                         className="form-control"
//                         value={profile.name}
//                         onChange={(e) => setProfile({...profile, name: e.target.value})}
//                         required
//                       />
//                     </div>
//                   </div>
//                   <div className="col-md-6">
//                     <div className="mb-3">
//                       <label className="form-label">Email</label>
//                       <input
//                         type="email"
//                         className="form-control"
//                         value={profile.email}
//                         onChange={(e) => setProfile({...profile, email: e.target.value})}
//                         required
//                       />
//                     </div>
//                   </div>
//                 </div>
//                 <div className="row">
//                   <div className="col-md-6">
//                     <div className="mb-3">
//                       <label className="form-label">Phone</label>
//                       <input
//                         type="tel"
//                         className="form-control"
//                         value={profile.phone}
//                         onChange={(e) => setProfile({...profile, phone: e.target.value})}
//                       />
//                     </div>
//                   </div>
//                   <div className="col-md-6">
//                     <div className="mb-3">
//                       <label className="form-label">Voter ID</label>
//                       <input
//                         type="text"
//                         className="form-control"
//                         value={profile.voterId}
//                         onChange={(e) => setProfile({...profile, voterId: e.target.value})}
//                       />
//                     </div>
//                   </div>
//                 </div>
//                 <div className="mb-3">
//                   <label className="form-label">Address</label>
//                   <textarea
//                     className="form-control"
//                     rows="3"
//                     value={profile.address}
//                     onChange={(e) => setProfile({...profile, address: e.target.value})}
//                   />
//                 </div>
                
//                 <div className="mb-3">
//                   <label className="form-label">Role</label>
//                   <input
//                     type="text"
//                     className="form-control"
//                     value={user.role || 'voter'}
//                     disabled
//                   />
//                 </div>

//                 <div className="d-flex gap-2">
//                   <button 
//                     type="submit" 
//                     className="btn btn-primary"
//                     disabled={saving}
//                   >
//                     {saving ? 'Saving...' : 'Update Profile'}
//                   </button>
//                   <button 
//                     type="button" 
//                     className="btn btn-secondary"
//                     onClick={() => navigate('/dashboard')}
//                   >
//                     Back to Dashboard
//                   </button>
//                   <button 
//                     type="button" 
//                     className="btn btn-danger"
//                     onClick={handleLogout}
//                   >
//                     Logout
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Profile;




import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    voterId: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchProfile();
  }, [user, navigate]);

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/profile', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      } else {
        setProfile({
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
          address: user.address || '',
          voterId: user.voterId || ''
        });
      }
    } catch (error) {
      setProfile({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        voterId: user.voterId || ''
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(profile)
      });

      if (response.ok) {
        alert('Profile updated successfully!');
      } else {
        const error = await response.json();
        alert(`Error: ${error.message}`);
      }
    } catch (error) {
      alert('Error updating profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="eci-profile-page">
        <div className="eci-loading">
          <div className="eci-spinner"></div>
          <span>Loading profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="eci-profile-page">
      <div className="eci-container">
        <div className="eci-profile-header">
          <h1 className="eci-profile-title">Profile Settings</h1>
          <p className="eci-profile-subtitle">Manage your account information and preferences</p>
        </div>

        <div className="eci-profile-content">
          <div className="eci-profile-card">
            <form onSubmit={handleUpdateProfile} className="eci-profile-form">
              <div className="eci-form-row">
                <div className="eci-form-group">
                  <label className="eci-form-label">Full Name</label>
                  <input
                    type="text"
                    className="eci-form-input"
                    value={profile.name}
                    onChange={(e) => setProfile({...profile, name: e.target.value})}
                    required
                  />
                </div>
                <div className="eci-form-group">
                  <label className="eci-form-label">Email</label>
                  <input
                    type="email"
                    className="eci-form-input"
                    value={profile.email}
                    onChange={(e) => setProfile({...profile, email: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="eci-form-row">
                <div className="eci-form-group">
                  <label className="eci-form-label">Phone Number</label>
                  <input
                    type="tel"
                    className="eci-form-input"
                    value={profile.phone}
                    onChange={(e) => setProfile({...profile, phone: e.target.value})}
                  />
                </div>
                <div className="eci-form-group">
                  <label className="eci-form-label">Voter ID</label>
                  <input
                    type="text"
                    className="eci-form-input"
                    value={profile.voterId}
                    onChange={(e) => setProfile({...profile, voterId: e.target.value})}
                  />
                </div>
              </div>

              <div className="eci-form-group">
                <label className="eci-form-label">Address</label>
                <textarea
                  className="eci-form-textarea"
                  rows="3"
                  value={profile.address}
                  onChange={(e) => setProfile({...profile, address: e.target.value})}
                />
              </div>
              
              <div className="eci-form-group">
                <label className="eci-form-label">Role</label>
                <input
                  type="text"
                  className="eci-form-input"
                  value={user.role || 'voter'}
                  disabled
                />
              </div>

              <div className="eci-profile-actions">
                <button 
                  type="submit" 
                  className="eci-btn eci-btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Update Profile'}
                </button>
                <button 
                  type="button" 
                  className="eci-btn eci-btn-secondary"
                  onClick={() => navigate('/dashboard')}
                >
                  Back to Dashboard
                </button>
                <button 
                  type="button" 
                  className="eci-btn eci-btn-danger"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            </form>
          </div>

          <div className="eci-profile-sidebar">
            <div className="eci-user-card">
              <div className="eci-user-avatar">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="eci-user-info">
                <h3 className="eci-user-name">{user.name || 'User'}</h3>
                <p className="eci-user-email">{user.email}</p>
                <p className="eci-user-role">{user.role || 'voter'}</p>
              </div>
            </div>

            <div className="eci-stats-card">
              <h4 className="eci-stats-title">Account Statistics</h4>
              <div className="eci-stats-list">
                <div className="eci-stat-item">
                  <span className="eci-stat-label">Elections Voted In</span>
                  <span className="eci-stat-value">5</span>
                </div>
                <div className="eci-stat-item">
                  <span className="eci-stat-label">Account Created</span>
                  <span className="eci-stat-value">2 months ago</span>
                </div>
                <div className="eci-stat-item">
                  <span className="eci-stat-label">Last Login</span>
                  <span className="eci-stat-value">Today</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
