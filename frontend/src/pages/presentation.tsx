import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from '../context/authContext';
import backendConfig from '../../backend.config.json';
import Header from "../components/header";
import axios from "axios";
import { useEffect, useState } from "react";

type Presentation = {
  id: string,
  name: string;
  description: string;
  thumbnail: string,
  slides: any[];
};

function Presentation() {
  const [ presentation, setPresentation ] = useState<Presentation>(null);

  const navigate = useNavigate();

  const { presentationId, slideNumber } = useParams();
  const { token } = useAuth();



  useEffect(() => {
    const loadPresentation = async () => {
      try {
        // console.log(`the tokey: ${token}`);
        const storeGetResponse = await axios.get(`${backendConfig.BACKEND_URL}/store`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
        // console.log(`the response: ${storeGetResponse.data.store.presentations[0].name}`);
        storeGetResponse.data.store.presentations.forEach((pres) => {
          if (pres.id === presentationId) {
            setPresentation( pres );
          } 
        });
      } catch (error) {
        console.log(`Issue saving information: ${error}`);
        if (error) {
          alert(`Issue saving information: ${error}`);
        }
      }
    }
    loadPresentation();
  }, []);

  return (
    <>
        <Header />
        <div id="presentation-page">
          { presentation !== null ?
          <>
            <h1>{presentation.name}</h1>
            <p>{presentation.description}</p>
          </>
            :
          <h1 className="error-text">No presentation found!</h1>
          }
          <div>
            { presentation.slides.length === 0 ?
              <>
                <h4>No slides!</h4>
                <button title="Add slide">

                </button>
              </> :
              <div>

              </div>
            }
          </div>
        </div>
    </>
  );
}

export default Presentation;