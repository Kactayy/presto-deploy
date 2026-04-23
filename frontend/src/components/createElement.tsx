import { useNavigate } from "react-router-dom";
import { useState } from "react";
// import { useAuth } from '../context/authContext';
import { useStore } from "../context/store";
// import type { SlideElement, SlideElementType } from "../helpers/helper";
import { fileToBase64, urlToBase64, type StoreData, type Element, type ElementType, type Presentation, type Slide } from '../helpers/helper';

export default function CreateElement ({ elementType, presentationId, slideNumber, onClose, setPresentation, element }: { elementType: ElementType; presentationId: string; slideNumber: number; onClose: () => void; setPresentation: (presentation: Presentation) => void; element: Element | null }) {
  const [text, setText] = useState(element?.text ?? '');
  const [color, setColor] = useState(element?.color ?? '#000');
  const [fontFamily, setFontFamily] = useState(element?.fontFamily ?? '');
  const [imageURL, setImageURL] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [fontSize, setFontSize] = useState(element?.fontSize ?? 10);
  const [height, setHeight] = useState(element?.height ?? 10);
  const [width, setWidth] = useState(element?.width ?? 10);
  const [xPosition, setXPosition] = useState(element?.x ?? 0);
  const [yPosition, setYPosition] = useState(element?.y ?? 0);
  const [layer, setLayer] = useState(element?.layer ?? 0);
  const [errorMessage, setErrorMessage] = useState('');

  // const { token } = useAuth();
  const navigate = useNavigate();
  const { doStore } = useStore();

  const submitCreateElement = async () => {
    if (elementType === "TEXTBLOCK" && text === "") {
      setErrorMessage("'Text' cannot be empty.");
      return;
    }
    if (elementType === "TEXTBLOCK" && fontSize <= 0 || fontSize >= 100) {
      setErrorMessage("Font size must be between 1-99.");
      return;
    }
    if (elementType === "TEXTBLOCK" && color === "") {
      setErrorMessage("Must specify color.");
      return;
    }
    if (elementType === "IMAGE" && image == null && imageURL === "" && element == null) {
      setErrorMessage("Must provide image.");
      return;
    }
    if (height > 100 || height < 1) {
      setErrorMessage("Height must be between 1-100.");
      return;
    }
    if (width > 100 || width < 1) {
      setErrorMessage("Width must be between 1-100.");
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

    let imageFile = undefined;
    if (elementType === "IMAGE") {
      console.log(`img: ${image}`);
      if (image != null) {
        imageFile = await fileToBase64(image);
      } else {
        if (element != null) {
          imageFile = element.image;
        }
        if (imageURL !== "") {
          imageFile = await urlToBase64(imageURL);
        }
      }
    }

    // const TheId = crypto.randomUUID();
    const NewElement = {
      id: element?.id ?? crypto.randomUUID(),
      elementType: elementType,
      text: text !== "" ? text : undefined,
      color: elementType === "TEXTBLOCK" ? color: undefined,
      fontSize: elementType === "TEXTBLOCK" ? fontSize: undefined,
      fontFamily: elementType === "TEXTBLOCK" ? fontFamily: undefined,
      image: imageFile,
      width: width,
      height: height,
      x: xPosition,
      y: yPosition,
      layer: layer,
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
                slides: pres.slides.map((slide: Slide) => {
                  if (element == null) {
                    return slide.number == slideNumber
                      ? {
                        ...slide,
                        elements: [
                          ...(slide.elements ?? []),
                          NewElement
                        ]
                      }
                      : slide
                  } else {
                    console.log(`ediiting the thungifig ${NewElement.id === element.id} or ${NewElement.x}`);
                    return slide.number == slideNumber
                      ? {
                        ...slide,
                        elements: slide.elements.map((elem: Element) => {
                          return elem.id === element.id
                            ? NewElement
                            : elem
                        })
                      }
                      : slide
                  }
                })
              }
              : pres
          })
        }
      };

      return updatedData;
    }

    const onSuccess = (newData: StoreData) => {
      navigate(`/presentation/${presentationId}/${slideNumber}`);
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
  const handleImageURL = (url: string) => {
    setImageURL(url);
  }

  const getTitle = () => {
    let title = element == null ? "Create " : "Edit ";
    if (elementType === "TEXTBLOCK") {
      title += "Text ";
    } else if (elementType === "IMAGE") {
      title += "Image ";
    } else if (elementType === "VIDEO") {
      title += "Video ";
    } else if (elementType === "CODE") {
      title += "Code ";
    }
    title += "Element"
    return title;
  };

  return (
    <div id="popup-container">
      <div id="create-element-form" className="default-form">
        <h3>{getTitle()}</h3>
        <p className="error-text">{errorMessage}</p>
        <div id="create-element-flex">
          <div id="create-element-left">
            { elementType === "TEXTBLOCK" &&
            <>
              <p>Text</p>
              <input type="text" id="create-element-text" value={text} placeholder="my text" onChange={e => setText(e.target.value)}></input>
              <p>Font Size</p>
              <input type="text" id="create-element-fontsize" value={fontSize} placeholder="0.1-20.0" onChange={e => setFontSize(Number(e.target.value))}></input>
              <p>Color (HEX)</p>
              <input type="text" id="create-element-color" value={color} placeholder="#abc123" onChange={e => setColor(e.target.value)}></input>
              <p>Font Family</p>
              <select value={fontFamily} onChange={e => setFontFamily(e.target.value)}>
                <option value="arial">Arial</option>
                <option value="serif">Serif</option>
                <option value="sans-serif">Sans Serif</option>
                <option value="georgia">Georgia</option>
                <option value="inter">Inter</option>
                <option value="roboto">Roboto</option>
              </select>
            </>
            }
            { elementType === "IMAGE" &&
            <>
              <p>Image</p>
              <input type="file" title="Choose image" onChange={e => handleImage(e.target.files)}></input>
              <p>Image URL</p>
              <input type="text" placeholder="https://myfileurl.com" onChange={e => handleImageURL(e.target.value)}></input>
              <p>Image Description</p>
              <input type="text" placeholder="picture of a house" onChange={e => setText(e.target.value)}></input>
            </>
            }
            <p>Layer</p>
            <input type="text" value={layer} placeholder="0-999" onChange={e => setLayer(Number(e.target.value))}></input>
          </div>
          { !element &&
          <div id="create-element-right">
            <p>Width</p>  
            <input type="text" value={width} placeholder="1-100" onChange={e => setWidth(Number(e.target.value))}></input>
            <p>Height</p>
            <input type="text" value={height} placeholder="1-100" onChange={e => setHeight(Number(e.target.value))}></input>
            <div id="element-position-flex">
              <p>X:</p>
              <input type="text" value={xPosition} placeholder="1-100" onChange={e => setXPosition(Number(e.target.value))}></input>
              <p>Y:</p>
              <input type="text" value={yPosition} placeholder="1-100" onChange={e => setYPosition(Number(e.target.value))}></input>
            </div>
          </div>
          }
        </div>
        <div id="cancel-confirm-buttons">
          <button title="Confirm creation" className="standard-button" onClick={submitCreateElement}>Confirm</button>
          <button title="Cancel" className="cancel-button" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}