import { useNavigate } from "react-router-dom";
import { useAuth } from '../context/authContext';

function Home() {
  const navigate = useNavigate();

  const { token } = useAuth();

  console.log(`the token is (in home): ${token}`)
  
  return (
    <div id="home-page">
      <h1>Welcome!</h1>
      <div id="welcome-auth-options">
        { token === '' ? (
            <>
              <button title="Go to login page" className="standard-button" onClick={() => navigate('/login')}>Sign In</button>
              <button title="Go to register page" className="standard-button" onClick={() => navigate('/register')}>Register</button>
            </>
          ) : (
            <button className="standard-button" onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
          )
        }
      </div>
    </div>
  );
}

export default Home;