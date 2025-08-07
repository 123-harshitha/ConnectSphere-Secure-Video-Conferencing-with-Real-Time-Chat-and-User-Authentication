import React from 'react';
import "../App.css";
import { Link, useNavigate } from 'react-router-dom';

function Landing() {
  const navigate = useNavigate();

  return (
    <div className='landingPageContainer'>
      <nav>
        <div className='navHeader'>
        <img src="/nexorabgr.png" alt="Nexora Logo" className="logoImage" />
           <h1>ConnectSphere</h1>
        </div>
        <div className="navList">
          <p onClick={() => navigate("/wjmejk")}>Join As Guest</p>
          <p onClick={() => navigate("/auth")}>Register</p>
          <div
            onClick={() => navigate("/auth")}
            role="button"
            tabIndex={0} // accessible keyboard navigation
            onKeyPress={(e) => e.key === 'Enter' && navigate("/auth")}
          >
            <p>Login</p>
          </div>
        </div>
      </nav>

      <div className="landingMainContainer">
        <div>
          <h1>
            <span style={{ color: 'orange' }}>Connect</span> With Your Loved Ones
          </h1>
          <p>Cover a distance by ConnectSphere Video Call</p>
          <div role='button'>
            <Link to="/auth">Login/Register</Link>
          </div>
        </div>
        <div>
          <img src="mobile.png" alt="Mobile phone showing video call" />
        </div>
      </div>
    </div>
  );
}

export default Landing;
