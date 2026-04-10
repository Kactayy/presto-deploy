import { useNavigate } from "react-router-dom";
import { useAuth } from '../context/authContext';
import Header from "../components/header";

function Presentation() {
  const navigate = useNavigate();

  const { token } = useAuth();

  console.log(`the token is (in home): ${token}`)
  
  return (
    <>
        <Header />
        <div id="presentation-page">
        <h1>HELL(o)!</h1>
        </div>
    </>
  );
}

export default Presentation;