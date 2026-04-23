import { useState } from "react";
// import { useAuth } from '../context/authContext';
import { useStore } from "../context/store";
// import type { SlideElement, SlideElementType } from "../helpers/helper";
import { fileToBase64, type Presentation, type Slide, type StoreData } from '../helpers/helper';


export default function CreateElement ({ presentationId, onClose, setPresentation, slide }: { presentationId: string; onClose: () => void; setPresentation: (presentation: Presentation) => void; slide: Slide }) {
  const [color, setColor] = useState(slide?.backgroundColor ?? '#FFF');
  const [image, setImage] = useState<File | undefined>(undefined);
  const [errorMessage, setErrorMessage] = useState('');

  // const { token } = useAuth();
  const { doStore } = useStore();

  const submitEditStyle = async () => {
    if (color === "" && image == null) {
      setErrorMessage("Please provide either a color or an image.");
      return;
    }

    let imageFile = undefined;
    if (image != null) {
      imageFile = await fileToBase64(image);
    } else {
      if (slide != null) {
        imageFile = slide.image;
      }
    }

    // const TheId = crypto.randomUUID();
    const NewSlide = {
      ...slide,
      backgroundColor: color,
      backgroundImage: imageFile,
    }
    
    const doMofiy = (newData: StoreData) => {

      const updatedData = {
        ...newData,
        store: {
          ...newData.store,
          presentations: newData.store.presentations.map((pres: Presentation) => {
            return pres.id === presentationId
              ? {
                ...pres,
                slides: pres.slides.map((sl: Slide) => {
                    return sl.number == slide.number
                        ? NewSlide
                        : sl
                })
              }
              : pres
          })
        }
      };

      return updatedData;
    }

    const onSuccess = (newData: StoreData ) => {
    //   navigate(`/presentation/${presentationId}/${slideNumber}`);
      newData.store.presentations.forEach((pres: Presentation) => {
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
          <button title="Confirm deletion" className="standard-button" onClick={submitEditStyle}>Confirm</button>
          <button title="Cancel" className="cancel-button" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}