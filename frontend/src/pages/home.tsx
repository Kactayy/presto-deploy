import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

    return (
        <div id="home-page">
            <h1>Welcome!</h1>
            <div id="welcome-auth-options">
                <button className="auth-button" onClick={() => navigate('/login')}>Sign In</button>
                <button className="auth-button" onClick={() => navigate('/register')}>Register</button>
            </div>
        </div>
    );
}

export default Home;