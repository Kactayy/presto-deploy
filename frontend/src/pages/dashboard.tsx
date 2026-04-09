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
  name: string;
  description: string;
  thumbnail: File,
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
      console.log(`the response: ${storeGetResponse.data.store.presentations[0].name}`);
      setPresentations( storeGetResponse.data.store.presentations );
    } catch (error) {
      console.log(`Issue saving information: ${error}`);
      if (error) {
        alert(`Issue saving information: ${error}`);
      }
    }
  }

  useEffect(() => {
    loadPresentations();
  }, []);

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
        <hr/>
        <div id="presentations-list-container">
        { presentations.length === 0 ?
          <p>Very empty here...</p> :
          presentations.map(presentation => (
            <button class="listed-presentation-button">
              <div class="listed-presentation-thumbnail">
                
              </div>
              <div class="listed-presentation-details">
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