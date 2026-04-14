import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from '../context/authContext';
import { useStore } from "../context/store";

export default function CreateElement ({ presentationId, slideNumber, onClose, setSlide }) {
  const [text, setText] = useState('');
  const [color, setColor] = useState('');
  const [fontSize, setFontSize] = useState(10);
  const [height, setHeight] = useState(10);
  const [width, setWidth] = useState(10);
  const [xPosition, setXPosition] = useState(0);
  const [yPosition, setYPosition] = useState(0);
  const [layer, setLayer] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');

  const { token } = useAuth();
  const navigate = useNavigate();
  const { doStore } = useStore();

  const submitCreateElement = async (e) => {
    e.preventDefault();
    if (text === "") {
      setErrorMessage("'Text' cannot be empty.");
      return;
    }
    if (height > 100 || height < 0) {
      setErrorMessage("Height must be between 0-100.");
      return;
    }
    if (width > 100 || width < 0) {
      setErrorMessage("Width must be between 0-100.");
      return;
    }
    if (xPosition > 100 || xPosition < 0) {
      setErrorMessage("Position X must be between 0-100.");
      return;
    }
    if (yPosition > 100 || yPosition < 0) {
      setErrorMessage("Position y must be between 0-100.");
      return;
    }
    if (layer > 999 || yPosition < 0) {
      setErrorMessage("Layer should be between 0-999.");
      return;
    }

    const TheId = crypto.randomUUID();
    const NewElement = {
      id: TheId,
      text: text,
      color: color,
      fontSize: fontSize,
      width: width,
      height: height,
      x: xPosition,
      y: yPosition,
      layer: layer,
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
                slides: pres.slides.map(slide => {
                  return slide.number == slideNumber
                    ? {
                      ...slide,
                      elements: [
                        ...(slide.elements ?? []),
                        NewElement
                      ]
                    }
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
      // setSlide();
      navigate(`/presentation/${presentationId}/${slideNumber}`);
      newData.store.presentations.forEach((pres) => {
        if (pres.id === presentationId) {
          pres.slides.forEach(slide => {
            if (slide.number === slideNumber) {
              slide.elements.push(NewElement);
              setSlide(slide);
            }
          });
        }
      });
      onClose();
    }

    doStore(doMofiy, onSuccess);
  }

  return (
    <div id="popup-container">
      <div id="create-element-form">
        <h3>Create Text Area</h3>
        <p className="error-text">{errorMessage}</p>
        <p>Text</p>
        <input type="text" placeholder="my text" onChange={e => setText(e.target.value)}></input>
        <p>Font Size</p>
        <input type="text" placeholder="0.1-20.0" onChange={e => setFontSize(e.target.value)}></input>
        <p>Color (HEX)</p>
        <input type="text" placeholder="#abc123" onChange={e => setColor(e.target.value)}></input>
        <p>Width</p>
        <input type="text" placeholder="1-100" onChange={e => setWidth(Number(e.target.value))}></input>
        <p>Height</p>
        <input type="text" placeholder="1-100" onChange={e => setHeight(Number(e.target.value))}></input>
        <div id="element-position-flex">
          <p>X:</p>
          <input type="text" placeholder="1-100" onChange={e => setXPosition(Number(e.target.value))}></input>
          <p>Y:</p>
          <input type="text" placeholder="1-100" onChange={e => setYPosition(Number(e.target.value))}></input>
        </div>
        <p>Layer</p>
        <input type="text" placeholder="0-999" onChange={e => setLayer(Number(e.target.value))}></input>
        
        <div id="cancel-confirm-buttons">
          <button title="Confirm deletion" className="standard-button" onClick={submitCreateElement}>Confirm</button>
          <button title="Cancel" className="cancel-button" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}