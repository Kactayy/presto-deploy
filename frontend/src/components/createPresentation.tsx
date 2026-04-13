import { useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../context/authContext';
import { useStore } from "../context/store";
import { fileToBase64 } from '../helpers/helper';

export default function CreatePresentation({ onClose }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const { token } = useAuth();
  const { doStore } = useStore();

  // const fileToBase64 = (file: File): Promise<string> => {
  //   return new Promise((resolve, reject) => {
  //     const reader = new FileReader();
  //     reader.readAsDataURL(file);

  //     reader.onload = () => resolve(reader.result as string);
  //     reader.onerror = reject;
  //   });
  // };

  const submitCreatePresentation = async (e) => {
    e.preventDefault();
    if (name === "") {
      setErrorMessage("Cannot have empty name.");
      return;
    }
    if (description === "") {
      setErrorMessage("Cannot have empty description.");
      return;
    }
    // if (!file) {
    //   setErrorMessage("Cannot have empty description.");
    //   return;
    // }
    // submitLogin(loginBody)
    // try {
    //   const storeGetResponse = await axios.get(`${backendConfig.BACKEND_URL}/store`,
    //     {
    //       headers: {
    //         'Authorization': `Bearer ${token}`
    //       }
    //     }
    //   );

    //   let newData = storeGetResponse.data;
    //   newData.store.presentations = newData.store.presentations || [];

    //   let image;
    //   if (file) {
    //     image = await fileToBase64(file);
    //   }
    //   newData.store.presentations.push({
    //     id: crypto.randomUUID(),
    //     name: name,
    //     description: description,
    //     thumbnail: image || null,
    //     slides: [], 
    //   })
    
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
    //   }
    // } catch (error) {
    //   console.log(`Issue saving information: ${error}`);
    //   if (error) {
    //     alert(`Issue saving information: ${error}`);
    //   }
    // }
    let image;
    if (file) {
      image = await fileToBase64(file);
    }
    const doMofiy = (newData) => {
      newData.store.presentations = newData.store.presentations || [];

      const TheId = crypto.randomUUID();
      // let storeData = newData;
      newData.store.presentations.push({
        id: TheId,
        name: name,
        description: description,
        thumbnail: image || null,
        slides: [], 
      });

      // console.log(`sdsadatatatat: ${JSON.stringify(newData)}`);

      return newData;
    }

    // const onSuccess = (newData) => {
    //   navigate(`/presentation/${presentationId}/${addSlideNum}`);
    //   newData.store.presentations.forEach((pres) => {
    //     if (pres.id === presentationId) {
    //       pres.slides.forEach(aSlide => {
    //         if (aSlide.number === addSlideNum) {
    //           setSlide(aSlide);
    //         }
    //       });
    //     }
    //   });
    // }

    doStore(doMofiy, onClose);
    // onClose();
  }

  const handleThumbnail = (files) => {
    if (files[0]) {
      setFile(files[0]);
    }
  }

  return (
    <div id="create-presentation-container">
      <form id="create-presentation-form" onSubmit={submitCreatePresentation}>
        <div id="close-create-presentation">
          <button onClick={onClose}>
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        <h2>Create New Presentation</h2>
        {errorMessage !== "" && <p className="error-text">{errorMessage}</p>}
        <p>Name</p>
        <input type="text" id="create-presentation-name" placeholder="My Presentation" onChange={e => setName(e.target.value)} ></input>

        <p>Description</p>
        <input type="text" id="create-presentation-description" placeholder="..." onChange={e => setDescription(e.target.value)}></input>
        <br></br>
        <input type="file" onChange={e => handleThumbnail(e.target.files)}></input>
        <br></br>

        <button id="create-presentation-submit" className='form-submit'>Submit</button>
      </form>
    </div>
  );
}