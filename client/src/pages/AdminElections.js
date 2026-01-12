// import React, { useEffect, useState, useCallback } from 'react';
// import { useAuth } from '../contexts/AuthContext';
// import { useNavigate } from 'react-router-dom';

// const AdminElections = () => {
//   const { user } = useAuth();
//   const navigate = useNavigate();
//   const [elections, setElections] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [showCreateForm, setShowCreateForm] = useState(false);
//   const [newElection, setNewElection] = useState({});

//   const fetchElections = useCallback(async () => {
//     try {
//       const response = await fetch('/api/admin/elections', {
//         headers: {
//           'Authorization': `Bearer ${localStorage.getItem('token')}`
//         }
//       });

//       if (response.ok) {
//         const data = await response.json();
//         setElections(data);
//       }
//     } catch (error) {
//       console.error('Error fetching elections:', error);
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

//     fetchElections();
//   }, [user, fetchElections]);

//   const handleCreateElection = async (e) => {};

//   const handleStatusChange = async (electionId, newStatus) => {
//     try {
//       const response = await fetch(`/api/admin/elections/${electionId}`, {
//         method: 'PUT',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${localStorage.getItem('token')}`
//         },
//         body: JSON.stringify({ status: newStatus })
//       });

//       if (response.ok) {
//         fetchElections();
//       } else {
//         const error = await response.json();
//         alert(`Error: ${error.message}`);
//       }
//     } catch (error) {
//       console.error('Error updating election:', error);
//       alert('Error updating election. Please try again.');
//     }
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
//       <div className="row">
//         <div className="col-md-12">
//           <h2>Manage Elections</h2>
//         </div>
//       </div>

//       {/* Create Election form removed per request */}

//       <div className="row mt-4">
//         <div className="col-md-12">
//           <div className="card">
//             <div className="card-body">
//               <h5>All Elections</h5>
//               {elections.length === 0 ? (
//                 <div className="alert alert-info">
//                   No elections found.
//                 </div>
//               ) : (
//                 <div className="table-responsive">
//                   <table className="table table-striped">
//                     <thead>
//                       <tr>
//                         <th>Title</th>
//                         <th>Status</th>
//                         <th>Start Date</th>
//                         <th>End Date</th>
//                         <th>Actions</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {elections.map((election) => (
//                         <tr key={election._id}>
//                           <td>{election.title}</td>
//                           <td>
//                             <span className={`badge ${
//                               election.status === 'active' ? 'bg-success' :
//                               election.status === 'completed' ? 'bg-secondary' :
//                               'bg-warning'
//                             }`}>
//                               {election.status}
//                             </span>
//                           </td>
//                           <td>{new Date(election.startDate).toLocaleString()}</td>
//                           <td>{new Date(election.endDate).toLocaleString()}</td>
//                           <td>
//                             <div className="btn-group" role="group">
//                               {election.status === 'draft' && (
//                                 <button
//                                   className="btn btn-sm btn-success"
//                                   onClick={() => handleStatusChange(election._id, 'active')}
//                                 >
//                                   Start
//                                 </button>
//                               )}
//                               {election.status === 'active' && (
//                                 <button
//                                   className="btn btn-sm btn-warning"
//                                   onClick={() => handleStatusChange(election._id, 'completed')}
//                                 >
//                                   End
//                                 </button>
//                               )}
//                               <button
//                                 className="btn btn-sm btn-primary"
//                                 onClick={() => navigate(`/admin/candidates?electionId=${election._id}`)}
//                               >
//                                 Manage Candidates
//                               </button>
//                             </div>
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AdminElections;



import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';

const AdminElections = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchElections = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/elections', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('eci_token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setElections(data);
      }
    } catch (error) {
      console.error('Error fetching elections:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return; // ProtectedRoute ensures admin
    fetchElections();
  }, [user, fetchElections]);

  const handleStatusChange = async (electionId, newStatus) => {
    try {
      const response = await fetch(`/api/admin/elections/${electionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('eci_token')}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        fetchElections();
      } else {
        const error = await response.json();
        alert(`Error: ${error.message}`);
      }
    } catch (error) {
      alert('Error updating election. Please try again.');
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { class: 'draft', label: 'Draft' },
      upcoming: { class: 'upcoming', label: 'Upcoming' },
      active: { class: 'active', label: 'Active' },
      completed: { class: 'completed', label: 'Completed' },
      cancelled: { class: 'cancelled', label: 'Cancelled' }
    };
    
    const config = statusConfig[status] || statusConfig.draft;
    return <span className={`eci-status-badge ${config.class}`}>{config.label}</span>;
  };

  if (loading) {
    return (
      <DashboardLayout title="Manage Elections" subtitle="Loading election data...">
        <div className="eci-loading">
          <div className="eci-spinner"></div>
          <span>Loading elections...</span>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      title="Election Management" 
      subtitle="Administer all election processes"
    >
      {/* Election Statistics */}
      <div className="eci-election-stats">
        <div className="eci-stat-card">
          <div className="eci-stat-icon">🏛️</div>
          <div className="eci-stat-content">
            <div className="eci-stat-value">{elections.length}</div>
            <div className="eci-stat-label">Total Elections</div>
          </div>
        </div>
        <div className="eci-stat-card">
          <div className="eci-stat-icon">⚡</div>
          <div className="eci-stat-content">
            <div className="eci-stat-value">{elections.filter(e => e.status === 'active').length}</div>
            <div className="eci-stat-label">Active Elections</div>
          </div>
        </div>
        <div className="eci-stat-card">
          <div className="eci-stat-icon">📊</div>
          <div className="eci-stat-content">
            <div className="eci-stat-value">{elections.filter(e => e.status === 'completed').length}</div>
            <div className="eci-stat-label">Completed</div>
          </div>
        </div>
        <div className="eci-stat-card">
          <div className="eci-stat-icon">⏰</div>
          <div className="eci-stat-content">
            <div className="eci-stat-value">{elections.filter(e => e.status === 'upcoming').length}</div>
            <div className="eci-stat-label">Upcoming</div>
          </div>
        </div>
      </div>

      {/* Elections Table */}
      <div className="eci-admin-table-section">
        <div className="eci-section-header">
          <h3>All Elections</h3>
          <p className="eci-section-subtitle">
            Manage election status and configurations
          </p>
        </div>

        {elections.length === 0 ? (
          <div className="eci-empty-state">
            <div className="eci-empty-icon">🗳️</div>
            <h4>No Elections Found</h4>
            <p>No elections have been created in the system yet.</p>
          </div>
        ) : (
          <div className="eci-table-container">
            <table className="eci-table">
              <thead>
                <tr>
                  <th>Election Title</th>
                  <th>Status</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Registered Voters</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {elections.map((election) => (
                  <tr key={election._id}>
                    <td>
                      <div className="eci-election-info">
                        <div className="eci-election-title">{election.title}</div>
                        {election.description && (
                          <div className="eci-election-description">{election.description}</div>
                        )}
                      </div>
                    </td>
                    <td>
                      {getStatusBadge(election.status)}
                    </td>
                    <td>
                      <div className="eci-date-info">
                        {new Date(election.startDate).toLocaleDateString()}
                        <div className="eci-time">{new Date(election.startDate).toLocaleTimeString()}</div>
                      </div>
                    </td>
                    <td>
                      <div className="eci-date-info">
                        {new Date(election.endDate).toLocaleDateString()}
                        <div className="eci-time">{new Date(election.endDate).toLocaleTimeString()}</div>
                      </div>
                    </td>
                    <td>
                      <span className="eci-voter-count">
                        {election.registeredVoters || 0}
                      </span>
                    </td>
                    <td>
                      <div className="eci-action-buttons">
                        {(election.status === 'draft' || election.status === 'upcoming') && (
                          <button
                            className="eci-btn eci-btn-success eci-btn-sm"
                            onClick={() => handleStatusChange(election._id, 'active')}
                          >
                            Start Election
                          </button>
                        )}
                        {election.status === 'active' && (
                          <button
                            className="eci-btn eci-btn-warning eci-btn-sm"
                            onClick={() => handleStatusChange(election._id, 'completed')}
                          >
                            End Election
                          </button>
                        )}
                        <button
                          className="eci-btn eci-btn-primary eci-btn-sm"
                          onClick={() => navigate(`/admin/candidates?electionId=${election._id}`)}
                        >
                          Manage Candidates
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Election Status Guide */}
      <div className="eci-info-section">
        <div className="eci-info-card">
          <h4>Election Status Guide</h4>
          <div className="eci-status-guide">
            <div className="eci-status-item">
              <span className="eci-status-badge draft">Draft</span>
              <span>Election is being prepared</span>
            </div>
            <div className="eci-status-item">
              <span className="eci-status-badge upcoming">Upcoming</span>
              <span>Scheduled but not yet started</span>
            </div>
            <div className="eci-status-item">
              <span className="eci-status-badge active">Active</span>
              <span>Voting is currently ongoing</span>
            </div>
            <div className="eci-status-item">
              <span className="eci-status-badge completed">Completed</span>
              <span>Voting has ended, results available</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminElections;