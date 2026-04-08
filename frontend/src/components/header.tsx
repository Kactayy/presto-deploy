import { useAuth } from '../context/authContext';


function Header() {
  const { logout } = useAuth();

  return (
    <div id="header-component">
      <div id="header-left">

      </div>
      <div id="header-right">
        <button className="auth-button" onClick={logout}>Logout</button>
      </div>
    </div>
  )
}

export default Header
