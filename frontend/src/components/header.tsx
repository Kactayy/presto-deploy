import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';


function Header() {
  const { logout } = useAuth();
  
  const navigate = useNavigate();

  return (
    <div id="header-component">
      <div id="header-left">
        <a href="#" onClick={() => navigate(`/`)}>Home</a>
        <a href="#" onClick={() => navigate(`/dashboard`)}>Dashboard</a>
      </div>
      <div id="header-right">
        <button className="standard-button" onClick={logout}>Logout</button>
      </div>
    </div>
  )
}

export default Header
