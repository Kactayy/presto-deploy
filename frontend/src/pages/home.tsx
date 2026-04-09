import { useNavigate } from "react-router-dom";
import { useAuth } from '../context/authContext';

function Home() {
  const navigate = useNavigate();

  const { token } = useAuth();

  console.log(`the token is (in home): ${token}`)
  
  return (
    <div id="home-page">
      <h1>Welcome!</h1>
      { token === '' &&
        <div id="welcome-auth-options">
          <button className="auth-button" onClick={() => navigate('/login')}>Sign In</button>
          <button className="auth-button" onClick={() => navigate('/register')}>Register</button>
        </div>
      }
    </div>
  );
}

export default Home;