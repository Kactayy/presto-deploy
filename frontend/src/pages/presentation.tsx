import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from '../context/authContext';
import backendConfig from '../../backend.config.json';
import { fileToBase64 } from '../helpers/helper';
import type { Presentation, Slide, Element, ElementType } from '../helpers/helper';
import Header from "../components/header";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { faPenToSquare } from '@fortawesome/free-solid-svg-icons';
import { faArrowRightToBracket } from '@fortawesome/free-solid-svg-icons';
import { faCircleCheck } from '@fortawesome/free-regular-svg-icons';
import { faTrashCan } from '@fortawesome/free-regular-svg-icons';
import { faAngleRight } from '@fortawesome/free-solid-svg-icons';
import { faAngleLeft } from '@fortawesome/free-solid-svg-icons';
import { faPalette } from '@fortawesome/free-solid-svg-icons';
import { faT } from '@fortawesome/free-solid-svg-icons';
import { faImage } from '@fortawesome/free-solid-svg-icons';
import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { useStore } from "../context/store";
import CreateElement from "../components/createElement";
import SlideElement from "../components/slideElement";
import EditSlideStyle from "../components/editSlideStyle";


type Drag = {
  id: string,
  x: number,
  y: number,
}

type ResizeState = {
  id: string;
  corner: "tl" | "tr" | "bl" | "br";
  startMouseX: number;
  startMouseY: number;
  startX: number;
  startY: number;
  startWidth: number;
  startHeight: number;
};

type StoreData = {
  store: {
    presentations: Presentation[];
  }
}

function PresentationPage() {
  const [ presentation, setPresentation ] = useState<Presentation | null>(null);
  const [ slideNum, setSlideNum ] = useState(0);
  const [ editPresentation, setEditPresentation ] = useState(false);
  const [ editStyles, setEditStyles ] = useState(false);
  const [ confirmDelete, setConfirmDelete ] = useState(false);
  const [ elementCreation, setElementCreation ] = useState<ElementType | null>(null);
  const [ editElement, setEditElement ] = useState<Element | null>(null);
  const [editedName, setEditedName] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  const [file, setFile] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [selectedElement, setSelectedElement] = useState('');
  const [dragging, setDragging] = useState<Drag | null>(null);
  const [resizing, setResizing] = useState<ResizeState | null>(null);

  const navigate = useNavigate();

  const { presentationId, slideNumber } = useParams();
  const { token } = useAuth();
  const { doStore } = useStore();

  useEffect(() => {
    // if (token === '') {
    //   navigate('/');
    // }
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
        storeGetResponse.data.store.presentations.forEach((pres: Presentation) => {
          if (pres.id === presentationId) {
            setPresentation( pres );
            if (pres.slides[Number(slideNumber)]) {
              setSlideNum(Number(slideNumber));
            }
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
  }, [slideNumber]);

  useEffect(() => {
    if (presentation) {
      if (presentation.slides[slideNum]) {
        setSlideNum(slideNum);
      } else {
        if (slideNum !== 0) {
          navigate(`/presentation/${presentationId}/${0}`);
        }
      }
    }
  }, [presentation, slideNumber]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        nextSlide();
      } else if (e.key === "ArrowLeft") {
        prevSlide();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []); //slideNum, presentation
  

  const startEditing = () => {
    setEditedName(presentation?.name || '');
    setEditedDescription(presentation?.description || '');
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
    if (!presentation) {
      return;
    }
    const newPresentation: Presentation = {
      ...presentation,
      name: editedName,
      description: editedDescription,
      ...(file && { thumbnail: file }),
    }

    const modify = (newData: StoreData) => {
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


  const addSlide = async (addSlideNum: number) => {
    const doMofiy = (newData: StoreData) => {
      const newSlide: Slide = {
        number: addSlideNum,
        backgroundColor: "#FFF",
        backgroundImage: undefined,
        image: undefined,
        elements: []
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

    const onSuccess = (newData: StoreData) => {
      navigate(`/presentation/${presentationId}/${addSlideNum}`);
      newData.store.presentations.forEach((pres: Presentation) => {
        if (pres.id === presentationId) {
          pres.slides.forEach(aSlide => {
            if (aSlide.number === addSlideNum) {
              setSlideNum(aSlide.number);
            }
          });
        }
      });
    }

    doStore(doMofiy, onSuccess);
  }

  const showDeleteConfirmation = () => {
    setConfirmDelete(true);
  }

  const handleDelete = async () => {
    const doDelete = (newData: StoreData) => {
      // newData.store.presentations = newData.store.presentations ?? [];
      newData.store.presentations = newData.store.presentations.filter( pres => pres.id !== presentationId);
      return newData;
    }

    const onSuccess = (newData: StoreData) => {
      navigate(`/dashboard`);
      newData.store.presentations.forEach((pres: Presentation) => {
        if (pres.id !== presentationId) {
          setPresentation(pres);
        }
      });
    }

    doStore(doDelete, onSuccess);
  }

  const handleThumbnail = async (files : FileList | null) => {

    if (files && files[0]) {
      const convertedFile = await fileToBase64(files[0]);
      setFile(convertedFile);
    }
  }

  const handleDeleteSlide = async () => {
    if (presentation == null) return;
    if (presentation.slides.length === 1) {
      showDeleteConfirmation();
      return;
    }

    const doDelete = (newData: StoreData) => {
      newData.store.presentations = newData.store.presentations.map(pres =>
        pres.id === presentationId
          ? {
              ...pres,
              slides: pres.slides
                  .filter(s => s.number !== slideNum)
                  .map(s => ({
                    ...s,
                    number:
                      s.number > slideNum
                        ? s.number - 1
                        : s.number
                  }))
            }
          : pres
      );

      // const slide = presentation.slides.filter(sl -> sl.number === slideNum);
      newData.store.presentations.forEach((pres) => {
        if (pres.id === presentationId) {
          pres.slides.forEach(aSlide => {
            if (aSlide.number > slideNum) {
              setSlideNum(aSlide.number);
            }
          });
        }
      });
      
      return newData;
    }

    const onSuccess = (newData: StoreData) => {
      newData.store.presentations.forEach((pres: Presentation) => {
        if (pres.id === presentationId) {
          setPresentation(pres);
        }
      });

      prevSlide();
      // console.log(`success, updating page slide num '${slideNumber}' curslidenum ${slide.number}`);
    }

    doStore(doDelete, onSuccess);
  }

  const closeCreateElement = () => {
    setElementCreation(null);
    setEditElement(null);
  }


  const nextSlide = () => {
    if (presentation == null) return;
    if (slideNum < presentation.slides.length - 1 ) {
      navigate(`/presentation/${presentation.id}/${slideNum+1}`);
    }
  }

  const prevSlide = () => {
    if (presentation == null) return;
    if (slideNum > 0) {
      navigate(`/presentation/${presentation.id}/${slideNum-1}`);
    }
  }
  
  const updateElementPosition = (id: string, x: number, y: number, width: number, height: number) => {
    if (presentation == null) return;
    const updatedPresentation =
    {
      ...presentation,
      slides: presentation.slides.map(s =>
          Number(s.number) === slideNum
          ? {
              ...s,
              elements: s.elements.map(el =>
                el.id === id
                  ? { ...el, x, y, width, height }
                  : el
              )
            }
          : s
      )
    };
    setPresentation(updatedPresentation);
  };

  const startDrag = (element: Element, e: React.MouseEvent) => {
    // console.log(`startin dragfd`);
    e.stopPropagation();

    if (selectedElement !== element.id) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();

    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;

    // setSelectedElement(element);
    setDragging({
      id: element.id,
      x: offsetX,
      y: offsetY,
    });
  }

  const mouseMoved = (e: React.MouseEvent) => {
    if (dragging) dragElement(e);
    if (resizing) resizeElement(e);
  };

  const dragElement = useCallback((e: React.MouseEvent) => {
    if (!dragging || !presentation || !canvasRef.current) return;
    e.stopPropagation();

    const canvas = canvasRef.current.getBoundingClientRect();

    let newX =
      ((e.clientX - canvas.left - dragging.x) / 500) * 100;

    let newY =
      ((e.clientY - canvas.top - dragging.y) / 500) * 100;

    const elem = presentation.slides[slideNum].elements.find(el => el.id === dragging.id);

    if (!elem) return;

    if (newX + elem.width > 100) {
      newX = 100 - elem.width;
    }
    if (newX < 0) {
      newX = 0;
    }
    if (newY + elem.height > 100) {
      newY = 100 - elem.height;
    }
    if (newY < 0) {
      newY = 0;
    }

    updateElementPosition(dragging.id, newX, newY, elem.width, elem.height);
  }, [dragging]);

  const resizeElement = useCallback((e: React.MouseEvent) => {
    if (!resizing || !presentation || !canvasRef.current) return;
    e.stopPropagation();

    const canvas = canvasRef.current.getBoundingClientRect();

    const dx =
      ((e.clientX - resizing.startMouseX) / canvas.width) * 100;

    const dy =
      ((e.clientY - resizing.startMouseY) / canvas.height) * 100;

    console.log(`dx is ${dx} and dy is ${dy}. ClientX ${e.clientX} and clientY ${e.clientY}`);

    let { startX, startY, startWidth, startHeight, corner } = resizing;

    let newX = startX;
    let newY = startY;
    let newWidth = startWidth;
    let newHeight = startHeight;

    switch (corner) {
      case "br":
        newWidth = startWidth + dx;
        newHeight = startHeight + dy;
        if (newX + newWidth > 100) {
          newWidth = 100 - newX;
        }
        if (newWidth < 1) {
          newWidth = 1;
        }
        if (newY + newHeight > 100) {
          newHeight = 100 - newY;
        }
        if (newHeight < 1) {
          newHeight = 1;
        }
        break;

      case "tr":
        newWidth = startWidth + dx;
        newHeight = startHeight - dy;
        newY = startY + dy;
        if (newX + newWidth > 100) {
          newWidth = 100 - newX;
        }
        if (newWidth < 1) {
          newWidth = 1;
        }
        if (newY < 0) {
          newHeight = newHeight + newY;
          newY = 0;
        }
        
        if (newHeight < 1) {
          newY = newY + newHeight;
          if (newY < 0) {
            newY = 0;
          }
          newHeight = 1;
        }
        break;

      case "bl":
        newWidth = startWidth - dx;
        newHeight = startHeight + dy;
        newX = startX + dx;
        
        if (newY + newHeight > 100) {
          newHeight = 100 - newY;
        }
        if (newHeight < 1) {
          newHeight = 1;
        }
        if (newX < 0) {
          newWidth = newWidth + newX;
          newX = 0;
        }
        if (newY < 0) {
          newHeight = newHeight + newY;
          newY = 0;
        }
        if (newWidth < 1) {
          newX = newX - ( 1 - newWidth );
          if (newX > 100) {
            newX = 100;
          }
          newWidth = 1;
        }
        break;

      case "tl":
        newWidth = startWidth - dx;
        newHeight = startHeight - dy;
        newX = startX + dx;
        newY = startY + dy;
        
        
        if (newX < 0) {
          newWidth = newWidth + newX;
          newX = 0;
        }
        if (newY < 0) {
          newHeight = newHeight + newY;
          newY = 0;
        }

        if (newHeight < 1) {
          newY = newY + newHeight;
          if (newY + 1 > 100) {
            newY = 99;
          }
          newHeight = 1;
        }
        if (newWidth < 1) {
          newX = newX - ( 1 - newWidth );
          if (newX + 1 > 100) {
            newX = 99;
          }
          newWidth = 1;
        }
        break;
    }



    const minSize = 5;

    if (newWidth < minSize) newWidth = minSize;
    if (newHeight < minSize) newHeight = minSize;

    updateElementPosition(resizing.id, newX, newY, newWidth, newHeight);
  }, [resizing]);

  const stopDragging = () => {
    setDragging(null);
    setSelectedElement('');
    setResizing(null);

    savePresentation();
  }

  // begin resizing of element
  const startResize = (element: Element, corner: "br" | "tl" | "tr" | "bl", e: React.MouseEvent) => {
    if (!canvasRef || !canvasRef.current) return;

    console.log(`rezing starting`);

    setResizing({
      id: element.id,
      corner,
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startX: element.x,
      startY: element.y,
      startWidth: element.width,
      startHeight: element.height,
    });
  };

  const savePresentation = () => {
    if (!presentation) return;
    const elemUpdate = (newData: StoreData) => {
      newData.store.presentations = newData.store.presentations || [];
      newData.store.presentations = newData.store.presentations.map((pres: Presentation) =>
        pres.id === presentationId
          ? presentation
          : pres
      );

      return newData;
    }

    doStore(elemUpdate);
  }

  const openSlideStyles = () => {
    setEditStyles(true);
  }

  const closeSlideStyling = () => {
    setEditStyles(false);
  }

  const slide = presentation?.slides?.find(sl => sl.number === slideNum) ?? null;
  
  return (
    <>
        <Header />
        <div
          id="presentation-page"
          onClick={stopDragging}
          onMouseMove={mouseMoved}
          onMouseUp={stopDragging}
        >
          <div id="presentation-header">
            <div>
              <button title="Return to dashboard" className="normal-button" onClick={() => navigate(`/dashboard`)}>
                <FontAwesomeIcon icon={faArrowRightToBracket} size="2x" />
              </button>
              { presentation ?
                <div>
                    { editPresentation ?
                      <div id="presentation-details">
                        <div id="presentation-name">
                          <input type="text" id="edit-presentation-name" value={editedName} onChange={(e) => setEditedName(e.target.value)} ></input>
                          <button title="Submit changes" className="normal-button" onClick={handleEditSubmit}>
                            <FontAwesomeIcon icon={faCircleCheck} size="2x" />
                          </button>
                        </div>
                        <input type="text" id="edit-presentation-description" value={editedDescription} onChange={(e) => setEditedDescription(e.target.value)} ></input>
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
            <div>
              <button title="Delete presentation" className="normal-button" onClick={showDeleteConfirmation}>
                <FontAwesomeIcon icon={faTrashCan} size="2x" />
              </button>
            </div>
          </div>
          <div id="slide-area-container">
            <div id="slide-and-toolbar">
              <div id="slide-container-left">
                { presentation !== null &&
                  <>
                  <button title="Add text" className="normal-button" onClick={() => {const newElem: ElementType = "TEXTBLOCK"; setElementCreation(newElem)}}>
                    <FontAwesomeIcon icon={faT} size="2x" />
                  </button>
                  <button title="Add image" className="normal-button" onClick={() => {const newElem: ElementType = "IMAGE"; setElementCreation(newElem)}}>
                    <FontAwesomeIcon icon={faImage} size="2x" />
                  </button>
                  </>
                }
              </div>
              <div id="slide-container">
                { presentation == null || presentation.slides.length === 0 ?
                  <div id="empty-slide">
                    <h3 className="error-text">No slides!</h3>
                    <button title="Add slide" className="normal-button" onClick={() => addSlide(0)}>
                      <FontAwesomeIcon icon={faPlus} size="2x" />
                    </button>
                  </div> :
                  <div
                  id="slide-canvas"
                  ref={canvasRef}
                  style={
                    slide?.backgroundImage
                      ? { backgroundImage: `url(${slide.backgroundImage})` }
                      : slide?.backgroundColor
                        ? { backgroundColor: slide.backgroundColor }
                        : {}
                  }
                  >
                    { presentation && slide && slide.elements &&
                      slide.elements.map(element => {
                        
                        if (element.elementType === "TEXTBLOCK") {
                          return (
                            <SlideElement
                            element={element}
                            startDrag={startDrag}
                            selectedElement={() => setSelectedElement(element.id)}
                            isSelected={() => selectedElement === (element.id)}
                            startResize={startResize}
                            editElement={() => {
                              setElementCreation(element.elementType);
                              setEditElement(element);
                            }}
                            >
                              <p
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  color: element.color || "#000",
                                  fontSize: `${element.fontSize}px` || "1.0em",
                                  ...(element.fontFamily && {fontFamily: element.fontFamily}),
                                  textAlign: "left",
                                  overflowY: "auto",
                                }}
                              >
                                {element.text}
                              </p>
                            </SlideElement>

                          );
                        }

                        if (element.elementType === "IMAGE" && element.image) {
                          return (
                            <SlideElement
                            element={element}
                            startDrag={startDrag}
                            selectedElement={() => setSelectedElement(element.id)}
                            isSelected={() => selectedElement === (element.id)}
                            startResize={startResize}
                            editElement={() => {
                              setElementCreation(element.elementType);
                              setEditElement(element);
                            }}
                            >
                              <img
                                key={element.id}
                                src={element.image}
                                alt={element.text || "My image"}
                                draggable={false}
                                onDoubleClick={() => {
                                  setElementCreation(element.elementType);
                                  setEditElement(element);
                                }}
                                style={{
                                  width: "100%",
                                  height: "100%",
                                }}
                              />
                            </SlideElement>
                          );
                        }

                        return null;
                      })
                    }
                  </div>
                }
              </div>
              <div id="slide-container-right">
                { presentation &&
                <>
                  <button title="Delete slide" className="normal-button" onClick={handleDeleteSlide}>
                    <FontAwesomeIcon icon={faTrashCan} size="2x" />
                  </button>
                  <button title="Slide style settings" className="normal-button" onClick={openSlideStyles}>
                    <FontAwesomeIcon icon={faPalette} size="2x" />
                  </button>
                </>
                }
              </div>
            </div>
            <div id="slide-deck">
              {presentation && presentation.slides
                .filter(sl => sl.number == slideNum && sl.elements)
                .map(slide => {
                return (
                <>
                  { presentation.slides.length > 1 &&
                    <button
                    key={slide.number}
                    title="Previous slide"
                    className="normal-button"
                    onClick={prevSlide}
                    style={{
                      ...(slide.number === 0 && {opacity: "0.5"}),
                    }}>
                      <FontAwesomeIcon icon={faAngleLeft} size="2x" />
                    </button>
                  }
                  { presentation.slides.map(deckSlide => (
                    <button key={deckSlide.number}
                    id={`slide-button-${deckSlide.number}`}
                    style={{
                      ...(slide.number === deckSlide.number && {border: "4px solid #999"}),
                    }}
                    className="slide-deck-button"
                    onClick={() => navigate(`/presentation/${presentation.id}/${deckSlide.number}`)}>
                      <div className="slide-deck-number">
                        <p>{deckSlide.number}</p>
                      </div>
                    </button>
                  ))}
                  <button title="Add slide" className="normal-button" onClick={() => addSlide(presentation.slides.length)}>
                    <FontAwesomeIcon icon={faPlus} size="2x" />
                  </button>
                  { presentation.slides.length > 1 &&
                    <button title="Next slide"
                    className="normal-button"
                    onClick={nextSlide}
                    style={{
                      ...(slide.number >= presentation.slides.length - 1 && {opacity: "0.5"}),
                    }}
                    >
                      <FontAwesomeIcon icon={faAngleRight} size="2x" />
                    </button>
                  }
                </>
                )})
              }
            </div>
          </div>
          { confirmDelete &&
            <div id="popup-container">
              <div id="delete-presentation-form">
                <p>Are you sure you want to delete the presentation?</p>
                <div id="cancel-confirm-buttons">
                  <button title="Confirm deletion" className="standard-button" onClick={handleDelete}>Confirm</button>
                  <button title="Cancel" className="cancel-button" onClick={() => setConfirmDelete(false)}>Cancel</button>
                </div>
              </div>
            </div>
          }
          { presentationId && elementCreation !== null &&
            <CreateElement
            presentationId={presentationId}
            slideNumber={slideNum}
            onClose={closeCreateElement}
            setPresentation={setPresentation}
            element={editElement}
            elementType={elementCreation}/>
          }
          { presentationId && slide && presentation && editStyles &&
            <EditSlideStyle
            presentationId={presentationId}
            onClose={closeSlideStyling}
            setPresentation={setPresentation}
            slide={slide}
            />
          }
        </div>
    </>
  );
}

export default PresentationPage;