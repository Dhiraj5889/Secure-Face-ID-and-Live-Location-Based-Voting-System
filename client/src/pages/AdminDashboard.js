// import React, { useEffect, useState, useCallback } from 'react';
// import { useAuth } from '../contexts/AuthContext';
// import { useNavigate } from 'react-router-dom';

// const AdminDashboard = () => {
//   const { user } = useAuth();
//   const navigate = useNavigate();
//   const [stats, setStats] = useState({
//     totalElections: 0,
//     activeElections: 0,
//     totalVoters: 0,
//     totalVotes: 0
//   });
//   const [loading, setLoading] = useState(true);

//   const fetchStats = useCallback(async () => {
//     try {
//       const response = await fetch('/api/admin/stats', {
//         headers: {
//           'Authorization': `Bearer ${localStorage.getItem('token')}`
//         }
//       });

//       if (response.ok) {
//         const data = await response.json();
//         setStats(data);
//       }
//     } catch (error) {
//       console.error('Error fetching stats:', error);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     if (!user) {
//       navigate('/login');
//       return;
//     }

//     // Check if user is admin - try different possible role properties
//     const isAdmin = user?.role === 'admin' || 
//                    user?.role === 'super_admin' || 
//                    user?.userType === 'admin' ||
//                    user?.adminId !== undefined ||
//                    user?.id?.startsWith('ADMIN') ||
//                    user?.name === 'admin';

//     if (!isAdmin) {
//       navigate('/login');
//       return;
//     }

//     fetchStats();
//   }, [user, fetchStats]); // Add fetchStats to dependencies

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
//       <div className="row">
//         <div className="col-md-12">
//           <h2>Admin Dashboard</h2>
//           <p className="text-muted">Welcome, {user?.name || user?.email}</p>
//         </div>
//       </div>

//       <div className="row mt-4">
//         <div className="col-md-3 mb-3">
//           <div className="card bg-primary text-white">
//             <div className="card-body text-center">
//               <h5>Total Elections</h5>
//               <h3>{stats.totalElections}</h3>
//             </div>
//           </div>
//         </div>
//         <div className="col-md-3 mb-3">
//           <div className="card bg-success text-white">
//             <div className="card-body text-center">
//               <h5>Active Elections</h5>
//               <h3>{stats.activeElections}</h3>
//             </div>
//           </div>
//         </div>
//         <div className="col-md-3 mb-3">
//           <div className="card bg-info text-white">
//             <div className="card-body text-center">
//               <h5>Total Voters</h5>
//               <h3>{stats.totalVoters}</h3>
//             </div>
//           </div>
//         </div>
//         <div className="col-md-3 mb-3">
//           <div className="card bg-warning text-white">
//             <div className="card-body text-center">
//               <h5>Total Votes</h5>
//               <h3>{stats.totalVotes}</h3>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="row mt-4">
//         <div className="col-md-12">
//           <h4>Quick Actions</h4>
//           <div className="row">
//             <div className="col-md-3 mb-3">
//               <div className="card">
//                 <div className="card-body text-center">
//                   <h5>Manage Elections</h5>
//                   <p className="text-muted">Create and manage elections</p>
//                   <button 
//                     className="btn btn-primary"
//                     onClick={() => navigate('/admin/elections')}
//                   >
//                     Go to Elections
//                   </button>
//                 </div>
//               </div>
//             </div>
//             <div className="col-md-3 mb-3">
//               <div className="card">
//                 <div className="card-body text-center">
//                   <h5>Manage Voters</h5>
//                   <p className="text-muted">Register and manage voters</p>
//                   <button 
//                     className="btn btn-primary"
//                     onClick={() => navigate('/admin/voters')}
//                   >
//                     Go to Voters
//                   </button>
//                 </div>
//               </div>
//             </div>
//             <div className="col-md-3 mb-3">
//               <div className="card">
//                 <div className="card-body text-center">
//                   <h5>Manage Candidates</h5>
//                   <p className="text-muted">Add and manage candidates</p>
//                   <button 
//                     className="btn btn-primary"
//                     onClick={() => navigate('/admin/candidates')}
//                   >
//                     Go to Candidates
//                   </button>
//                 </div>
//               </div>
//             </div>
//             <div className="col-md-3 mb-3">
//               <div className="card">
//                 <div className="card-body text-center">
//                   <h5>View Profile</h5>
//                   <p className="text-muted">Manage your profile</p>
//                   <button 
//                     className="btn btn-primary"
//                     onClick={() => navigate('/profile')}
//                   >
//                     Go to Profile
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AdminDashboard;

import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import LiveLocation from '../components/LiveLocation';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalElections: 0,
    activeElections: 0,
    totalVoters: 0,
    totalVotes: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('eci_token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return; // ProtectedRoute enforces auth/admin; avoid navigation loops
    fetchStats();
  }, [user, fetchStats]);

  const adminStats = [
    {
      label: 'Total Elections',
      value: stats.totalElections,
      icon: '🏛️',
      change: 5
    },
    {
      label: 'Active Elections',
      value: stats.activeElections,
      icon: '⚡',
      change: 2
    },
    {
      label: 'Registered Voters',
      value: stats.totalVoters,
      icon: '👥',
      change: 15
    },
    {
      label: 'Total Votes Cast',
      value: stats.totalVotes,
      icon: '🗳️',
      change: 8
    }
  ];

  const quickActions = [
    {
      title: 'Manage Elections',
      description: 'Create and manage elections',
      icon: '🏛️',
      action: () => navigate('/admin/elections'),
      color: 'primary'
    },
    {
      title: 'Manage Voters',
      description: 'Register and manage voters',
      icon: '👥',
      action: () => navigate('/admin/voters'),
      color: 'secondary'
    },
    {
      title: 'Manage Candidates',
      description: 'Add and manage candidates',
      icon: '🎯',
      action: () => navigate('/admin/candidates'),
      color: 'accent'
    },
    {
      title: 'View Profile',
      description: 'Manage your profile',
      icon: '👤',
      action: () => navigate('/profile'),
      color: 'outline'
    }
  ];

  if (loading) {
    return (
      <DashboardLayout title="Admin Dashboard" subtitle="Loading administration panel...">
        <div className="eci-loading">
          <div className="eci-spinner"></div>
          <span>Loading admin dashboard...</span>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      title="Administration Dashboard" 
      subtitle={`Welcome, ${user?.name || user?.email || 'Administrator'}`}
      stats={adminStats}
    >
      {/* Quick Actions Section */}
      <div className="eci-admin-actions-section">
        <div className="eci-section-header">
          <h3 className="eci-section-title">Quick Actions</h3>
          <p className="eci-section-subtitle">Manage your election system efficiently</p>
        </div>

        <div className="eci-admin-actions-grid">
          {quickActions.map((action, index) => (
            <div key={index} className="eci-admin-action-card">
              <div className="eci-action-icon">{action.icon}</div>
              <div className="eci-action-content">
                <h4 className="eci-action-title">{action.title}</h4>
                <p className="eci-action-description">{action.description}</p>
              </div>
              <button 
                className={`eci-btn eci-btn-${action.color} eci-action-btn`}
                onClick={action.action}
              >
                Access
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="eci-recent-activity-section">
        <div className="eci-section-header">
          <h3 className="eci-section-title">Recent Activity</h3>
          <p className="eci-section-subtitle">Latest system activities and events</p>
        </div>

        <div className="eci-activity-timeline">
          <div className="eci-activity-item">
            <div className="eci-activity-indicator"></div>
            <div className="eci-activity-content">
              <p className="eci-activity-text">New voter registration completed</p>
              <p className="eci-activity-time">2 minutes ago</p>
            </div>
          </div>
          <div className="eci-activity-item">
            <div className="eci-activity-indicator"></div>
            <div className="eci-activity-content">
              <p className="eci-activity-text">Election results published</p>
              <p className="eci-activity-time">1 hour ago</p>
            </div>
          </div>
          <div className="eci-activity-item">
            <div className="eci-activity-indicator"></div>
            <div className="eci-activity-content">
              <p className="eci-activity-text">System maintenance completed</p>
              <p className="eci-activity-time">3 hours ago</p>
            </div>
          </div>
          <div className="eci-activity-item">
            <div className="eci-activity-indicator"></div>
            <div className="eci-activity-content">
              <p className="eci-activity-text">New candidate approved</p>
              <p className="eci-activity-time">5 hours ago</p>
            </div>
          </div>
        </div>
      </div>

      {/* Live Location Section */}
      <LiveLocation />

      {/* System Status Section */}
      <div className="eci-system-status-section">
        <div className="eci-section-header">
          <h3 className="eci-section-title">System Status</h3>
          <p className="eci-section-subtitle">Current system health and performance</p>
        </div>

        <div className="eci-status-grid">
          <div className="eci-status-item online">
            <div className="eci-status-indicator"></div>
            <div className="eci-status-content">
              <span className="eci-status-label">Voting System</span>
              <span className="eci-status-value">Operational</span>
            </div>
          </div>
          <div className="eci-status-item online">
            <div className="eci-status-indicator"></div>
            <div className="eci-status-content">
              <span className="eci-status-label">Database</span>
              <span className="eci-status-value">Connected</span>
            </div>
          </div>
          <div className="eci-status-item online">
            <div className="eci-status-indicator"></div>
            <div className="eci-status-content">
              <span className="eci-status-label">Security</span>
              <span className="eci-status-value">Active</span>
            </div>
          </div>
          <div className="eci-status-item online">
            <div className="eci-status-indicator"></div>
            <div className="eci-status-content">
              <span className="eci-status-label">Backup</span>
              <span className="eci-status-value">Updated</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
