import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from '../context/authContext';
import backendConfig from '../../backend.config.json';
import { fileToBase64 } from '../helpers/helper';
import Header from "../components/header";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { faPenToSquare } from '@fortawesome/free-solid-svg-icons';
import { faArrowRightToBracket } from '@fortawesome/free-solid-svg-icons';
import { faCircleCheck } from '@fortawesome/free-regular-svg-icons';
import axios from "axios";
import { useEffect, useState } from "react";
import { useStore } from "../context/store";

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
  const [ editPresentation, setEditPresentation ] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  const [file, setFile] = useState<string>(null);

  const navigate = useNavigate();

  const { presentationId, slideNumber } = useParams();
  const { token } = useAuth();
  const { doStore } = useStore();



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

  const startEditing = () => {
    setEditedName(presentation.name);
    setEditedDescription(presentation.description);
    setEditPresentation(true);
  };

  const handleEditSubmit = () => {
    if (editedName === '') {
      setEditPresentation(false);
      return;
    }
    if (editedDescription === '') {
      setEditPresentation(false);
      return;
    }
    const newPresentation = {
      ...presentation,
      name: editedName,
      description: editedDescription,
    }

    if (file) {
      newPresentation.thumbnail = file;
    }

    const modify = (newData) => {
      // newData.store.presentations.forEach(pres => {
      //   if (pres.id === presentationId) {

      //   }
      // })
      newData.store.presentations = [
        ...newData.store.presentations,
        newPresentation
      ];
      return newData;
    }

    doStore(modify);

    setPresentation(newPresentation);

    setEditPresentation(false);
  };


  const addSlide = async (addSlideNum) => {
    const doMofiy = (newData) => {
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
      return newData;
    }

    const onSuccess = (newData) => {
      navigate(`/presentation/${presentationId}/${addSlideNum}`);
      newData.store.presentations.forEach((pres) => {
        if (pres.id === presentationId) {
          pres.slides.forEach(aSlide => {
            if (aSlide.number === addSlideNum) {
              setSlide(aSlide);
            }
          });
        }
      });
    }

    doStore(doMofiy, onSuccess);
    // try {
    //   const storeGetResponse = await axios.get(`${backendConfig.BACKEND_URL}/store`,
    //     {
    //       headers: {
    //         'Authorization': `Bearer ${token}`
    //       }
    //     }
    //   );

    //   let newData = storeGetResponse.data;

    //   const newSlide = {
    //     number: addSlideNum
    //   }
    //   if (presentation == null) {
    //     return;
    //   }
    //   presentation.slides.push(newSlide);

    //   console.log(`pressy, dsfd: ${presentation.slides[0].number}`);

    //   newData.store.presentations = (newData.store.presentations ?? []).map(pres =>
    //     pres.id === presentationId
    //       ? presentation
    //       : pres
    //   );

    //   newData.store.presentations.forEach((pres) => {
    //     if (pres.id === presentationId) {
    //       console.log(`slide count should be now: ${pres.slides.length}`);
    //     }
    //   });
    
    //   const storePutResponse = await axios.put(`${backendConfig.BACKEND_URL}/store`, 
    //       newData
    //     ,
    //     {
    //       headers: {
    //         'Authorization': `Bearer ${token}`
    //       }
    //     }
    //   );
    //   if (storePutResponse.status == 200) {
    //     console.log(`PUT this data: ${newData}`);
    //     navigate(`/presentation/${presentationId}/${newSlide.number}`);
    //     setSlide(newSlide);
    //   }
    // } catch (error) {
    //   console.log(`Issue saving information: ${error}`);
    //   if (error) {
    //     alert(`Issue saving information: ${error}`);
    //   }
    // }
  }

  const handleThumbnail = async (files : File[]) => {
    
    if (files[0]) {
      const convertedFile = await fileToBase64(files[0]);
      setFile(convertedFile);
    }
  }

  return (
    <>
        <Header />
        <div id="presentation-page">
          <div id="presentation-header">
            <button title="Add slide" className="normal-button" onClick={() => navigate(`/dashboard`)}>
              <FontAwesomeIcon icon={faArrowRightToBracket} size="2x" />
            </button>
            { presentation !== null ?
            <div>
                { editPresentation ?
                  <div id="presentation-details">
                    <div id="presentation-name">
                      <input type="text" onChange={(e) => setEditedName(e.target.value)} ></input>
                      <button title="Submit changes" className="normal-button" onClick={handleEditSubmit}>
                        <FontAwesomeIcon icon={faCircleCheck} size="2x" />
                      </button>
                    </div>
                    <input type="text" onChange={(e) => setEditedDescription(e.target.value)} ></input>
                    <div id="thumbnail-edit">
                      <p>Change thumbnail: </p> 
                      <input type="file" onChange={e => handleThumbnail(e.target.files)}></input>
                    </div>
                  </div>
                  :
                  <>
                    <div id="presentation-name">
                      <h1>{presentation.name}</h1>
                      <button title="Edit presentation info" className="normal-button" onClick={startEditing}>
                        <FontAwesomeIcon icon={faPenToSquare} size="2x" />
                      </button>
                    </div>
                    <p>{presentation.description}</p>
                  </>
                }
                
            </div>
              :
            <h1 className="error-text">No presentation found!</h1>
            }
          </div>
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