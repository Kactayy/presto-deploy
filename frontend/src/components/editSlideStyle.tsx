import { useNavigate } from "react-router-dom";
import { useState } from "react";
// import { useAuth } from '../context/authContext';
import { useStore } from "../context/store";
// import type { SlideElement, SlideElementType } from "../helpers/helper";
import { fileToBase64, urlToBase64 } from '../helpers/helper';

export default function CreateElement ({ presentationId, onClose, setPresentation, slide }) {
  const [color, setColor] = useState(slide?.color ?? '#FFF');
  const [image, setImage] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // const { token } = useAuth();
  const { doStore } = useStore();

  const submitCreateElement = async (e) => {
    e.preventDefault();
    if (elementType === "TEXTBLOCK" && text === "") {
      setErrorMessage("'Text' cannot be empty.");
      return;
    }

    let imageFile = undefined;
    if (elementType === "IMAGE") {
      if (image != null) {
        imageFile = await fileToBase64(image);
      } else {
        if (slide != null) {
          imageFile = slide.image;
        }
      }
    }

    // const TheId = crypto.randomUUID();
    const NewSlide = {
      ...slide,
      color: elementType === "TEXTBLOCK" ? color: undefined,
      image: imageFile,
    }
    
    const doMofiy = (newData) => {

      const updatedData = {
        ...newData,
        store: {
          ...newData.store,
          presentations: newData.store.presentations.map(pres => {
            return pres.id === presentationId
              ? {
                ...pres,
                slides: pres.slides.map(sl => {
                    return sl.number == slide.number
                        ? NewSlide
                        : slide
                })
              }
              : pres
          })
        }
      };

      return updatedData;
    }

    const onSuccess = (newData) => {
    //   navigate(`/presentation/${presentationId}/${slideNumber}`);
      newData.store.presentations.forEach((pres) => {
        if (pres.id === presentationId) {
          setPresentation(pres);
        }
      });
      onClose();
    }

    doStore(doMofiy, onSuccess);
  }

  const handleImage = (files: FileList | null) => {
    if (files && files[0]) {
      setImage(files[0]);
    }
  }

  return (
    <div id="popup-container">
      <div id="slide-style-form" className="default-form">
        <h3>Edit Slide Style</h3>
        <p className="error-text">{errorMessage}</p>

        <h4>Slide Background</h4>
        <p>Colour</p>
        <input type="text" value={color} placeholder="#abc123" onChange={e => setColor(e.target.value)}></input>
        
        <p>OR</p>

        <p>Image</p>
        <input type="file" title="Choose image" onChange={e => handleImage(e.target.files)}></input>
          
        <div id="cancel-confirm-buttons">
          <button title="Confirm deletion" className="standard-button" onClick={submitCreateElement}>Confirm</button>
          <button title="Cancel" className="cancel-button" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}