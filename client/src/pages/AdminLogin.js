// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Link } from 'react-router-dom';

// const AdminLogin = () => {
//   const [formData, setFormData] = useState({
//     username: '',
//     password: ''
//   });
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const navigate = useNavigate();

//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError('');

//     try {
//       const response = await fetch('/api/auth/login/admin', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify(formData),
//       });

//       const data = await response.json();

//       if (response.ok) {
//         // Store admin token and info
//         localStorage.setItem('token', data.token);
//         localStorage.setItem('user', JSON.stringify({
//           ...data.admin,
//           userType: 'admin'
//         }));
        
//         // Redirect to admin dashboard
//         navigate('/admin');
//       } else {
//         setError(data.message || 'Login failed');
//       }
//     } catch (err) {
//       setError('Network error. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-saffron-50 via-white to-india-green-50 flex items-center justify-center p-4">
//       <div className="max-w-md w-full space-y-8">
//         {/* Header */}
//         <div className="text-center">
//           <div className="mx-auto w-24 h-24 bg-gradient-to-r from-saffron-500 to-chakra-blue-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
//             <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
//             </svg>
//           </div>
//           <h2 className="text-3xl font-bold text-neutral-900 mb-2">भारत वोट Admin</h2>
//           <p className="text-neutral-600 font-medium">Enter your credentials to access the admin panel</p>
//         </div>

//         {/* Login Form */}
//         <div className="glass-card p-8">
//           <form onSubmit={handleSubmit} className="space-y-6">
//             {error && (
//               <div className="bg-error-50 border border-error-200 text-error-700 px-4 py-3 rounded-lg text-sm">
//                 {error}
//               </div>
//             )}

//             <div className="form-group">
//               <label htmlFor="username" className="form-label">
//                 Username
//               </label>
//               <input
//                 type="text"
//                 id="username"
//                 name="username"
//                 value={formData.username}
//                 onChange={handleChange}
//                 required
//                 className="form-control"
//                 placeholder="Enter your username"
//                 autoComplete="username"
//               />
//             </div>

//             <div className="form-group">
//               <label htmlFor="password" className="form-label">
//                 Password
//               </label>
//               <input
//                 type="password"
//                 id="password"
//                 name="password"
//                 value={formData.password}
//                 onChange={handleChange}
//                 required
//                 className="form-control"
//                 placeholder="Enter your password"
//                 autoComplete="current-password"
//               />
//             </div>

//             <button
//               type="submit"
//               disabled={loading}
//               className={`w-full py-4 px-6 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center ${
//                 loading
//                   ? 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
//                   : 'bg-saffron-500 hover:bg-saffron-600 text-white shadow-lg hover:shadow-xl'
//               }`}
//             >
//               {loading ? (
//                 <>
//                   <div className="spinner w-4 h-4 mr-2"></div>
//                   Signing In...
//                 </>
//               ) : (
//                 <>
//                   <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
//                   </svg>
//                   Sign In
//                 </>
//               )}
//             </button>
//           </form>

//           {/* Footer */}
//           <div className="mt-6 text-center">
//             <p className="text-sm text-neutral-600">
//               Need help? Contact system administrator
//             </p>
//             <Link to="/" className="text-sm text-saffron-600 hover:text-saffron-700 font-medium mt-2 inline-block">
//               ← Back to Home
//             </Link>
//           </div>
//         </div>

//         {/* Demo Credentials */}
//         <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
//           <h4 className="text-sm font-semibold text-neutral-700 mb-2">Demo Credentials</h4>
//           <div className="text-xs text-neutral-600 space-y-1">
//             <p><strong>Username:</strong> admin</p>
//             <p><strong>Password:</strong> admin123</p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AdminLogin;








import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Notification from '../components/Notification';

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(formData.username, formData.password, 'admin');
      
      if (result.success) {
        navigate('/admin');
      } else {
        setError(result.error || 'Login failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="eci-auth-container">
      <div className="eci-auth-header">
        <div className="eci-auth-badge">Administrator Access</div>
        <div className="eci-admin-logo">
          <div className="eci-admin-emblem">🔐</div>
        </div>
        <h1 className="eci-auth-title">डिजिटल सुरक्षित मतदान मंच Admin</h1>
        <p className="eci-auth-subtitle">
          Secure access to Election Commission administration panel
        </p>
      </div>

      <div className="eci-auth-card">
        {error && (
          <Notification
            type="error"
            title="Login Error"
            message={error}
            duration={6000}
            onClose={() => setError('')}
          />
        )}

        <form onSubmit={handleSubmit} className="eci-auth-form">
          <div className="eci-form-group">
            <label className="eci-form-label">Admin Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              className="eci-form-input"
              placeholder="Enter your username"
              autoComplete="username"
            />
          </div>

          <div className="eci-form-group">
            <label className="eci-form-label">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="eci-form-input"
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="eci-btn eci-btn-primary eci-btn-lg eci-auth-submit"
          >
            {loading ? (
              <LoadingSpinner size="small" text="Signing In..." />
            ) : (
              <>
                <span className="eci-btn-icon">→</span>
                Access Admin Panel
              </>
            )}
          </button>
        </form>

        <div className="eci-auth-links">
          <p className="eci-auth-help">
            Need help? Contact system administrator
          </p>
          <Link to="/" className="eci-auth-link">
            ← Back to Home
          </Link>
        </div>

        <div className="eci-demo-credentials">
          <h4 className="eci-demo-title">Demo Credentials</h4>
          <div className="eci-demo-info">
            <p><strong>Username:</strong> admin</p>
            <p><strong>Password:</strong> admin123</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;