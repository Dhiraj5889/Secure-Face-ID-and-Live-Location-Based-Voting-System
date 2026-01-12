// import React from 'react';
// import { useAuth } from '../contexts/AuthContext';

// const VerificationPending = () => {
//   const { user, logout } = useAuth();

//   return (
//     <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
//       <div className="sm:mx-auto sm:w-full sm:max-w-md">
//         <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
//           <div className="text-center">
//             <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100">
//               <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
//               </svg>
//             </div>
//             <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
//               Verification Pending
//             </h2>
//             <p className="mt-2 text-sm text-gray-600">
//               Your account is pending verification by an administrator.
//             </p>
//           </div>

//           <div className="mt-6">
//             <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
//               <div className="flex">
//                 <div className="flex-shrink-0">
//                   <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
//                     <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
//                   </svg>
//                 </div>
//                 <div className="ml-3">
//                   <h3 className="text-sm font-medium text-yellow-800">
//                     Account Status
//                   </h3>
//                   <div className="mt-2 text-sm text-yellow-700">
//                     <p>
//                       Your voter registration is under review. You will be notified once your account is verified.
//                     </p>
//                     {user && (
//                       <p className="mt-1">
//                         <strong>Voter ID:</strong> {user.voterId || 'N/A'}
//                       </p>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="mt-6">
//             <button
//               onClick={logout}
//               className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//             >
//               Sign Out
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default VerificationPending;










import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

const VerificationPending = () => {
  const { user, logout } = useAuth();

  return (
    <div className="eci-verification-container">
      <div className="eci-verification-card">
        <div className="eci-verification-icon">
          <div className="eci-verification-badge">⏳</div>
        </div>
        
        <div className="eci-verification-content">
          <h1 className="eci-verification-title">Verification Pending</h1>
          <p className="eci-verification-subtitle">
            Your account is pending verification by an administrator
          </p>

          <div className="eci-alert eci-alert-warning">
            <div className="eci-alert-content">
              <h3 className="eci-alert-title">Account Status</h3>
              <p className="eci-alert-message">
                Your voter registration is under review. You will be notified once your account is verified.
                This process typically takes 24-48 hours.
              </p>
              {user && (
                <div className="eci-user-info">
                  <p><strong>Voter ID:</strong> {user.voterId || 'N/A'}</p>
                  <p><strong>Name:</strong> {user.name || 'N/A'}</p>
                </div>
              )}
            </div>
          </div>

          <div className="eci-verification-actions">
            <button
              onClick={logout}
              className="eci-btn eci-btn-outline"
            >
              Sign Out
            </button>
            <Link to="/" className="eci-btn eci-btn-secondary">
              Back to Home
            </Link>
          </div>

          <div className="eci-verification-help">
            <p className="eci-help-text">
              If you have questions about your verification status, 
              please contact the Election Commission helpline.
            </p>
            <div className="eci-contact-info">
              <span>📞 Voter Helpline: 011-23717391</span>
              <span>✉️ Email: complaints@eci.gov.in</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerificationPending;