import { useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { useStore } from "../context/store";
import { fileToBase64, type StoreData } from '../helpers/helper';

export default function CreatePresentation({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const { doStore } = useStore();

  const submitCreatePresentation = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (name === "") {
      setErrorMessage("Cannot have empty name.");
      return;
    }
    if (description === "") {
      setErrorMessage("Cannot have empty description.");
      return;
    }
    
    let image = null;
    if (file) {
      image = await fileToBase64(file);
    }
    const doMofiy = (newData: StoreData) => {
      newData.store.presentations = newData.store.presentations || [];

      const TheId = crypto.randomUUID();
      // let storeData = newData;
      newData.store.presentations.push({
        id: TheId,
        name: name,
        description: description,
        thumbnail: image || '',
        slides: [], 
      });

      // console.log(`sdsadatatatat: ${JSON.stringify(newData)}`);

      return newData;
    }

    doStore(doMofiy, onClose);
    // onClose();
  }

  const handleThumbnail = (files: FileList | null) => {
    if (files && files[0]) {
      setFile(files[0]);
    }
  }

  return (
    <div id="popup-container">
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
        <input type="file" id="create-presentation-image" onChange={e => handleThumbnail(e.target.files)}></input>
        <br></br>

        <button id="create-presentation-submit" className='form-submit'>Submit</button>
      </form>
    </div>
  );
}