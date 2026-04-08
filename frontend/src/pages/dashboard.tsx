import { useNavigate } from "react-router-dom";
import Header from "../components/header";

function Dashboard() {
  const navigate = useNavigate();

    return (
      <>
        <Header />
        <div id="dashboard-page">
          <h1>Welcome!</h1>
          <div id="welcome-auth-options">
            <button className="auth-button" onClick={() => navigate('/login')}>Sign In</button>
            <button className="auth-button" onClick={() => navigate('/register')}>Register</button>
          </div>
        </div>
      </>
    );
}

export default Dashboard;