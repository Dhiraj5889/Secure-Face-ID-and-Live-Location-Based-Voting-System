// import React from 'react';

// const ECIFooter = () => {
// 	return (
// 		<footer className="eci-footer">
// 			<div className="eci-footer-inner">
// 				<div style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: 12 }}>
// 					<div>
// 						<p style={{ margin: 0, fontWeight: 600 }}>Digital secure voting platform</p>
// 						<p style={{ margin: 0, color: '#6b7280' }}>Accessible, secure, and transparent voting</p>
// 					</div>
// 					<nav aria-label="Footer" style={{ display: 'flex', gap: 12 }}>
// 						<a href="/help" className="eci-link">Help</a>
// 						<a href="/accessibility" className="eci-link">Accessibility</a>
// 						<a href="/privacy" className="eci-link">Privacy</a>
// 					</nav>
// 				</div>
// 				<p style={{ marginTop: 8, color: '#6b7280' }}>© {new Date().getFullYear()} Digital secure voting platform</p>
// 			</div>
// 		</footer>
// 	);
// };

// export default ECIFooter;

import React from 'react';

const ECIFooter = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="eci-footer">
      <div className="eci-footer-main">
        <div className="eci-container">
          <div className="eci-footer-content">
            <div className="eci-footer-section">
              <h3 className="eci-footer-title">Digital secure voting platform</h3>
              <p className="eci-footer-description">
                Nirvachan Sadan, Ashoka Road, New Delhi 110001
              </p>
              <p className="eci-footer-contact">
                Phone: 011-23717391 | Email: complaints@eci.gov.in
              </p>
            </div>
            
            <div className="eci-footer-section">
              <h4 className="eci-footer-subtitle">Quick Links</h4>
              <ul className="eci-footer-links">
                <li><a href="/help" className="eci-footer-link">Voter Helpline</a></li>
                <li><a href="/accessibility" className="eci-footer-link">Accessibility</a></li>
                <li><a href="/privacy" className="eci-footer-link">Privacy Policy</a></li>
                <li><a href="/terms" className="eci-footer-link">Terms of Service</a></li>
              </ul>
            </div>
            
            <div className="eci-footer-section">
              <h4 className="eci-footer-subtitle">Follow Us</h4>
              <div className="eci-social-links">
                <a href="#" className="eci-social-link">Twitter</a>
                <a href="#" className="eci-social-link">Facebook</a>
                <a href="#" className="eci-social-link">YouTube</a>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="eci-footer-bottom">
        <div className="eci-container">
          <div className="eci-footer-bottom-content">
            <p className="eci-copyright">
              © {currentYear} Digital secure voting platform. All rights reserved.
            </p>
            <p className="eci-disclaimer">
              This is an official website of the Digital secure voting platform
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default ECIFooter;
