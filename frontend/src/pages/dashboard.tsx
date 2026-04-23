import { useNavigate } from "react-router-dom";
import { useAuth } from '../context/authContext';
import backendConfig from '../../backend.config.json';
import Header from "../components/header";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSquarePlus } from '@fortawesome/free-regular-svg-icons';
import { use, useEffect, useState } from "react";
import axios from "axios";
import CreatePresentation from "../components/createPresentation";

type Presentation = {
  id: string,
  name: string;
  description: string;
  thumbnail: string,
  slides: any[];
};

function Dashboard() {
  const [showCreatePresentation, setShowCreatePresentation] = useState(false);
  const [presentations, setPresentations] = useState<Presentation[]>([]);

  const { token } = useAuth();

  const navigate = useNavigate();

  


  const loadPresentations = async () => {
    try {
      // console.log(`the tokey: ${token}`);
      const storeGetResponse = await axios.get(`${backendConfig.BACKEND_URL}/store`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      let data = storeGetResponse.data.store.presentations || [];
      setPresentations( data );
    } catch (error) {
      console.log(`Issue saving information: ${error}`);
      if (error) {
        alert(`Issue saving information: ${error}`);
      }
    }
  }

  useEffect(() => {
    console.log(`the token in dashy: ${token}`)
    if (token === '') {
      return;
    }
    loadPresentations();
  }, [showCreatePresentation]);

  const closeCreatePresentation = () => {
    setShowCreatePresentation(false);
  }

  // console.log(`presentation is: ${presentations[0].name}`);

  return (
    <>
      <Header />
      <div id="dashboard-page">
        {/* <button title="Create New Presentation" onClick={() => setShowCreatePresentation(true)}>
          <FontAwesomeIcon icon={faSquarePlus} size="2x" />
          {/* <FontAwesomeIcon icon={byPrefixAndName.far['square-plus']}/> */}
        {/* </button> */}
        {/* <hr/> */}
        <div id="presentations-list-header">
          <h1>My Presentations:</h1>
          <button title="Create New Presentation" className="normal-button" onClick={() => setShowCreatePresentation(true)}>
            <FontAwesomeIcon icon={faSquarePlus} size="2x" />
            {/* <FontAwesomeIcon icon={byPrefixAndName.far['square-plus']}/> */}
          </button>
        </div>
        <div id="presentations-list-container">
        { presentations.length === 0 ?
          <p>Very empty here...</p> :
          presentations.map(presentation => (
            <button key={presentation.id} className="listed-presentation-button" onClick={() => navigate(`/presentation/${presentation.id}/0`)}>
              <div className="listed-presentation-thumbnail">
                { presentation.thumbnail !== null &&
                  <img src={presentation.thumbnail} />
                }
              </div>
              <div className="listed-presentation-details">
                <div>
                  <h3>{presentation.name}</h3>
                  <h3>{presentation.slides.length}</h3>
                </div>
                <h4>{presentation.description}</h4>
              </div>
            </button>
          ))
        }
        </div>
      </div>
      { showCreatePresentation &&
        <CreatePresentation onClose={closeCreatePresentation} >

        </CreatePresentation>
      }
    </>
  );
}

export default Dashboard;