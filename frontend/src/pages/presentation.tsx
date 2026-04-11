import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from '../context/authContext';
import backendConfig from '../../backend.config.json';
import Header from "../components/header";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import axios from "axios";
import { useEffect, useState } from "react";

type Presentation = {
  id: string,
  name: string;
  description: string;
  thumbnail: string,
  slides: any[];
};

type Slide = {
  number: number,
};

function Presentation() {
  const [ presentation, setPresentation ] = useState<Presentation>(null);
  const [ slide, setSlide ] = useState<Slide>(null);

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
        console.log(`the response: ${storeGetResponse.data.store.presentations[0].name}`);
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


  const addSlide = async (addSlideNum) => {
    try {
      const storeGetResponse = await axios.get(`${backendConfig.BACKEND_URL}/store`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      let newData = storeGetResponse.data;

      const newSlide = {
        number: addSlideNum
      }
      if (presentation == null) {
        return;
      }
      presentation.slides.push(newSlide);

      console.log(`pressy, dsfd: ${presentation.slides[0].number}`);

      newData.store.presentations = (newData.store.presentations ?? []).map(pres =>
        pres.id === presentationId
          ? presentation
          : pres
      );

      newData.store.presentations.forEach((pres) => {
        if (pres.id === presentationId) {
          console.log(`slide count should be now: ${pres.slides.length}`);
        }
      });
    
      const storePutResponse = await axios.put(`${backendConfig.BACKEND_URL}/store`, 
          newData
        ,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      if (storePutResponse.status == 200) {
        console.log(`PUT this data: ${newData}`);
      }
    } catch (error) {
      console.log(`Issue saving information: ${error}`);
      if (error) {
        alert(`Issue saving information: ${error}`);
      }
    }
  }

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
          <div id="slide-area-container">
            <div id="slide-container">
              { presentation === null || presentation.slides.length === 0 ?
                <>
                  <h3 className="error-text">No slides!</h3>
                  <button title="Add slide" className="normal-button" onClick={() => addSlide(0)}>
                    <FontAwesomeIcon icon={faPlus} size="2x" />
                  </button>
                </> :
                <div>

                </div>
              }
            </div>
          </div>
        </div>
    </>
  );
}

export default Presentation;