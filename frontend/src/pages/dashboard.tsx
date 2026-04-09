import { useNavigate } from "react-router-dom";
import Header from "../components/header";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSquarePlus } from '@fortawesome/free-regular-svg-icons';
import { useState } from "react";
import CreatePresentation from "../components/createPresentation";

function Dashboard() {
  const [showCreatePresentation, setShowCreatePresentation] = useState(false);

  const navigate = useNavigate();


  const closeCreatePresentation = () => {
    setShowCreatePresentation(false);
  }

  return (
    <>
      <Header />
      <div id="dashboard-page">
        <button title="Create New Presentation" onClick={() => setShowCreatePresentation(true)}>
          <FontAwesomeIcon icon={faSquarePlus} size="2x" />
          {/* <FontAwesomeIcon icon={byPrefixAndName.far['square-plus']}/> */}
        </button>
      </div>
      { showCreatePresentation &&
        <CreatePresentation onClose={closeCreatePresentation} >

        </CreatePresentation>
      }
    </>
  );
}

export default Dashboard;