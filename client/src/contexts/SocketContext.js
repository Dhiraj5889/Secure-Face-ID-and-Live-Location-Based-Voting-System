// import React, { createContext, useContext, useEffect, useState } from 'react';
// import { io } from 'socket.io-client';
// import { useAuth } from './AuthContext';

// const SocketContext = createContext();

// export const SocketProvider = ({ children }) => {
//   const [socket, setSocket] = useState(null);
//   const [isConnected, setIsConnected] = useState(false);
//   const [connectionError, setConnectionError] = useState(null);
//   const { isAuthenticated, token } = useAuth();

//   useEffect(() => {
//     if (isAuthenticated && token) {
//       // Initialize socket connection
//       const newSocket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
//         auth: {
//           token: token
//         },
//         transports: ['websocket', 'polling']
//       });

//       // Connection event handlers
//       newSocket.on('connect', () => {
//         console.log('Socket connected:', newSocket.id);
//         setIsConnected(true);
//         setConnectionError(null);
//       });

//       newSocket.on('disconnect', (reason) => {
//         console.log('Socket disconnected:', reason);
//         setIsConnected(false);
//         setConnectionError(reason);
//       });

//       newSocket.on('connect_error', (error) => {
//         console.error('Socket connection error:', error);
//         setConnectionError(error.message);
//         setIsConnected(false);
//       });

//       // Reconnection event handlers
//       newSocket.on('reconnect', (attemptNumber) => {
//         console.log('Socket reconnected after', attemptNumber, 'attempts');
//         setIsConnected(true);
//         setConnectionError(null);
//       });

//       newSocket.on('reconnect_attempt', (attemptNumber) => {
//         console.log('Socket reconnection attempt:', attemptNumber);
//       });

//       newSocket.on('reconnect_error', (error) => {
//         console.error('Socket reconnection error:', error);
//         setConnectionError(error.message);
//       });

//       newSocket.on('reconnect_failed', () => {
//         console.error('Socket reconnection failed');
//         setConnectionError('Failed to reconnect to server');
//         setIsConnected(false);
//       });

//       setSocket(newSocket);

//       // Cleanup function
//       return () => {
//         newSocket.close();
//         setSocket(null);
//         setIsConnected(false);
//         setConnectionError(null);
//       };
//     } else {
//       // Disconnect socket if user is not authenticated
//       if (socket) {
//         socket.close();
//         setSocket(null);
//         setIsConnected(false);
//         setConnectionError(null);
//       }
//     }
//   }, [isAuthenticated, token]);

//   // Join election room
//   const joinElection = (electionId) => {
//     if (socket && isConnected) {
//       socket.emit('join-election', electionId);
//     }
//   };

//   // Leave election room
//   const leaveElection = (electionId) => {
//     if (socket && isConnected) {
//       socket.emit('leave-election', electionId);
//     }
//   };

//   // Cast vote
//   const castVote = (voteData) => {
//     if (socket && isConnected) {
//       socket.emit('cast-vote', voteData);
//     }
//   };

//   // Request real-time results
//   const requestResults = (electionId) => {
//     if (socket && isConnected) {
//       socket.emit('request-results', electionId);
//     }
//   };

//   // Listen for vote updates
//   const onVoteUpdate = (callback) => {
//     if (socket) {
//       socket.on('vote-update', callback);
//       return () => socket.off('vote-update', callback);
//     }
//     return () => {};
//   };

//   // Listen for results updates
//   const onResultsUpdate = (callback) => {
//     if (socket) {
//       socket.on('results-update', callback);
//       return () => socket.off('results-update', callback);
//     }
//     return () => {};
//   };

//   // Listen for vote errors
//   const onVoteError = (callback) => {
//     if (socket) {
//       socket.on('vote-error', callback);
//       return () => socket.off('vote-error', callback);
//     }
//     return () => {};
//   };

//   // Listen for election status updates
//   const onElectionStatusUpdate = (callback) => {
//     if (socket) {
//       socket.on('election-status-update', callback);
//       return () => socket.off('election-status-update', callback);
//     }
//     return () => {};
//   };

//   // Listen for admin notifications
//   const onAdminNotification = (callback) => {
//     if (socket) {
//       socket.on('admin-notification', callback);
//       return () => socket.off('admin-notification', callback);
//     }
//     return () => {};
//   };

//   // Listen for voter notifications
//   const onVoterNotification = (callback) => {
//     if (socket) {
//       socket.on('voter-notification', callback);
//       return () => socket.off('voter-notification', callback);
//     }
//     return () => {};
//   };

//   // Get connection status
//   const getConnectionStatus = () => {
//     return {
//       isConnected,
//       connectionError,
//       socketId: socket?.id || null
//     };
//   };

//   // Reconnect manually
//   const reconnect = () => {
//     if (socket) {
//       socket.connect();
//     }
//   };

//   const value = {
//     socket,
//     isConnected,
//     connectionError,
//     joinElection,
//     leaveElection,
//     castVote,
//     requestResults,
//     onVoteUpdate,
//     onResultsUpdate,
//     onVoteError,
//     onElectionStatusUpdate,
//     onAdminNotification,
//     onVoterNotification,
//     getConnectionStatus,
//     reconnect
//   };

//   return (
//     <SocketContext.Provider value={value}>
//       {children}
//     </SocketContext.Provider>
//   );
// };

// // Custom hook to use socket context
// export const useSocket = () => {
//   const context = useContext(SocketContext);
//   if (!context) {
//     throw new Error('useSocket must be used within a SocketProvider');
//   }
//   return context;
// };

// export default SocketContext;











import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const { isAuthenticated, token } = useAuth();

  useEffect(() => {
    if (isAuthenticated && token) {
      const newSocket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
        auth: {
          token: token
        },
        transports: ['websocket', 'polling'],
        query: {
          system: 'eci_voting',
          version: '1.0'
        }
      });

      newSocket.on('connect', () => {
        console.log('🟢 ECI Socket connected:', newSocket.id);
        setIsConnected(true);
        setConnectionError(null);
        
        // Join system channels
        newSocket.emit('join-system', 'eci_voting_system');
      });

      newSocket.on('disconnect', (reason) => {
        console.log('🟡 ECI Socket disconnected:', reason);
        setIsConnected(false);
        setConnectionError(reason);
      });

      newSocket.on('connect_error', (error) => {
        console.error('🔴 ECI Socket connection error:', error);
        setConnectionError('Unable to connect to ECI servers');
        setIsConnected(false);
      });

      newSocket.on('reconnect', (attemptNumber) => {
        console.log('🟢 ECI Socket reconnected after', attemptNumber, 'attempts');
        setIsConnected(true);
        setConnectionError(null);
      });

      newSocket.on('reconnect_attempt', (attemptNumber) => {
        console.log('🟡 ECI Socket reconnection attempt:', attemptNumber);
      });

      newSocket.on('reconnect_error', (error) => {
        console.error('🔴 ECI Socket reconnection error:', error);
        setConnectionError('Reconnecting to ECI servers...');
      });

      newSocket.on('reconnect_failed', () => {
        console.error('🔴 ECI Socket reconnection failed');
        setConnectionError('Failed to reconnect. Please refresh the page.');
        setIsConnected(false);
      });

      // ECI Specific Events
      newSocket.on('eci-system-alert', (data) => {
        console.log('🔔 ECI System Alert:', data);
      });

      newSocket.on('eci-vote-update', (data) => {
        console.log('🗳️ ECI Vote Update:', data);
      });

      newSocket.on('eci-results-update', (data) => {
        console.log('📊 ECI Results Update:', data);
      });

      setSocket(newSocket);

      return () => {
        newSocket.emit('leave-system', 'eci_voting_system');
        newSocket.close();
        setSocket(null);
        setIsConnected(false);
        setConnectionError(null);
      };
    } else {
      if (socket) {
        socket.close();
        setSocket(null);
        setIsConnected(false);
        setConnectionError(null);
      }
    }
  }, [isAuthenticated, token]);

  const joinElection = (electionId) => {
    if (socket && isConnected) {
      // New namespace
      socket.emit('eci-join-election', {
        electionId,
        timestamp: Date.now(),
        system: 'eci'
      });
      // Legacy server namespace
      socket.emit('join-election', electionId);
    }
  };

  const leaveElection = (electionId) => {
    if (socket && isConnected) {
      socket.emit('eci-leave-election', electionId);
      socket.emit('leave-election', electionId);
    }
  };

  const castVote = (voteData) => {
    if (socket && isConnected) {
      socket.emit('eci-cast-vote', {
        ...voteData,
        system: 'eci',
        securityToken: 'eci_secured_' + Date.now()
      });
    }
  };

  const requestResults = (electionId) => {
    if (socket && isConnected) {
      socket.emit('eci-request-results', {
        electionId,
        requestId: 'eci_req_' + Date.now()
      });
    }
  };

  const onVoteUpdate = (callback) => {
    if (socket) {
      socket.on('eci-vote-update', callback);
      socket.on('vote-update', callback);
      return () => {
        socket.off('eci-vote-update', callback);
        socket.off('vote-update', callback);
      };
    }
    return () => {};
  };

  const onResultsUpdate = (callback) => {
    if (socket) {
      socket.on('eci-results-update', callback);
      socket.on('results-update', callback);
      return () => {
        socket.off('eci-results-update', callback);
        socket.off('results-update', callback);
      };
    }
    return () => {};
  };

  const onVoteError = (callback) => {
    if (socket) {
      socket.on('eci-vote-error', callback);
      return () => socket.off('eci-vote-error', callback);
    }
    return () => {};
  };

  const onElectionStatusUpdate = (callback) => {
    if (socket) {
      socket.on('eci-election-status', callback);
      return () => socket.off('eci-election-status', callback);
    }
    return () => {};
  };

  const onAdminNotification = (callback) => {
    if (socket) {
      socket.on('eci-admin-notification', callback);
      return () => socket.off('eci-admin-notification', callback);
    }
    return () => {};
  };

  const onVoterNotification = (callback) => {
    if (socket) {
      socket.on('eci-voter-notification', callback);
      return () => socket.off('eci-voter-notification', callback);
    }
    return () => {};
  };

  const getConnectionStatus = () => {
    return {
      isConnected,
      connectionError,
      socketId: socket?.id || null,
      system: 'ECI Voting System'
    };
  };

  const reconnect = () => {
    if (socket) {
      socket.connect();
    }
  };

  const getConnectionQuality = () => {
    if (!isConnected) return 'disconnected';
    if (connectionError) return 'poor';
    return 'excellent';
  };

  const value = {
    socket,
    isConnected,
    connectionError,
    joinElection,
    leaveElection,
    castVote,
    requestResults,
    onVoteUpdate,
    onResultsUpdate,
    onVoteError,
    onElectionStatusUpdate,
    onAdminNotification,
    onVoterNotification,
    getConnectionStatus,
    getConnectionQuality,
    reconnect
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default SocketContext;
