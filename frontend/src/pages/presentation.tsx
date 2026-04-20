import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from '../context/authContext';
import backendConfig from '../../backend.config.json';
import { fileToBase64, urlToBase64 } from '../helpers/helper';
import type { Presentation, Slide, SlideElement, SlideElementType } from '../helpers/helper';
import Header from "../components/header";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { faPenToSquare } from '@fortawesome/free-solid-svg-icons';
import { faArrowRightToBracket } from '@fortawesome/free-solid-svg-icons';
import { faCircleCheck } from '@fortawesome/free-regular-svg-icons';
import { faTrashCan } from '@fortawesome/free-regular-svg-icons';
import { faAngleRight } from '@fortawesome/free-solid-svg-icons';
import { faAngleLeft } from '@fortawesome/free-solid-svg-icons';
import { faT } from '@fortawesome/free-solid-svg-icons';
import { faImage } from '@fortawesome/free-solid-svg-icons';
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useStore } from "../context/store";
import CreateElement from "../components/createElement";

// type Presentation = {
//   id: string,
//   name: string;
//   description: string;
//   thumbnail: string,
//   slides: Slide[];
// };

// type Slide = {
//   number: number,
//   elements: SlideElement[],
// };

// type SlideElement = {
//   id: string,
//   text: string | undefined,
//   image: string | undefined,
//   width: number,
//   height: number,
//   x: number,
//   y: number,
//   layer: number,
//   fontSize: number | undefined,
//   color: string,
// };

type Drag = {
  id: string,
  x: Number,
  y: Number,
}

function Presentation() {
  const [ presentation, setPresentation ] = useState<Presentation>(null);
  const [ slideNum, setSlideNum ] = useState(0);
  const [ editPresentation, setEditPresentation ] = useState(false);
  const [ confirmDelete, setConfirmDelete ] = useState(false);
  const [ elementCreation, setElementCreation ] = useState<SlideElementType | null>(null);
  const [ editElement, setEditElement ] = useState<SlideElement | null>(null);
  const [editedName, setEditedName] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  const [file, setFile] = useState<string>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  // const [selectedElement, setSelectedElement] = useState<SlideElement | null>(null);
  const [dragging, setDragging] = useState<Drag | null>(null);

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
  }, []);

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
  }, [presentation]);

  useEffect(() => {
    const handleKeyDown = (e) => {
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
        number: addSlideNum,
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

    const onSuccess = (newData) => {
      navigate(`/presentation/${presentationId}/${addSlideNum}`);
      newData.store.presentations.forEach((pres) => {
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
    const doDelete = (newData) => {
      // newData.store.presentations = newData.store.presentations ?? [];
      newData.store.presentations = newData.store.presentations.filter( pres => pres.id !== presentationId);
      return newData;
    }

    const onSuccess = (newData) => {
      navigate(`/dashboard`);
      newData.store.presentations.forEach(pres => {
        if (pres.id !== presentationId) {
          setPresentation(pres);
        }
      });
    }

    doStore(doDelete, onSuccess);
  }

  const handleThumbnail = async (files : File[]) => {
    
    if (files[0]) {
      const convertedFile = await fileToBase64(files[0]);
      setFile(convertedFile);
    }
  }

  const handleDeleteSlide = async () => {
    if (presentation.slides.length === 1) {
      showDeleteConfirmation();
      return;
    }

    const doDelete = (newData) => {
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

    const onSuccess = (newData) => {
      newData.store.presentations.forEach((pres) => {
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

  const openCreateText = () => {
    // add
  }

  const addText = () => {

  }

  const nextSlide = () => {
    if (slideNum < presentation.slides.length - 1 ) {
      navigate(`/presentation/${presentation.id}/${slideNum+1}`);
    }
  }

  const prevSlide = () => {
    if (slideNum > 0) {
      navigate(`/presentation/${presentation.id}/${slideNum-1}`);
    }
  }
  
  const updateElementPosition = (id: string, x: number, y: number) => {
    // doStore(data => ({
    //   ...data,
    //   presentations: data.presentations.map(p =>
    //     p.id === presentationId
    //       ? {
    //           ...p,
    //           slides: p.slides.map(s =>
    //             s.number === slideNumber
    //               ? {
    //                   ...s,
    //                   elements: s.elements.map(el =>
    //                     el.id === id
    //                       ? { ...el, x, y }
    //                       : el
    //                   )
    //                 }
    //               : s
    //           )
    //         }
    //       : p
    //   )
    // }));
    // setPresentation()

    const updatedPresentation =
    {
      ...presentation,
      slides: presentation.slides.map(s =>
          Number(s.number) === slideNum
          ? {
              ...s,
              elements: s.elements.map(el =>
                el.id === id
                  ? { ...el, x, y }
                  : el
              )
            }
          : s
      )
    };
    setPresentation(updatedPresentation);
  };

  const startDrag = (element, e) => {
    console.log(`startin dragfd`);
    e.stopPropagation();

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

  const dragElement = (e: React.MouseEvent) => {
    if (!dragging || !canvasRef.current) return;

    const canvas = canvasRef.current.getBoundingClientRect();

    // const canvas = e.currentTarget.getBoundingClientRect();

    const x =
      ((e.clientX - canvas.left - dragging.x) / 500) * 100;

    const y =
      ((e.clientY - canvas.top - dragging.y) / 500) * 100;

    
    
    updateElementPosition(dragging.id, x, y);
  }

  const stopDragging = (e: React.MouseEvent) => {
    setDragging(null);

    const elemUpdate = (newData) => {
      newData.store.presentations = newData.store.presentations.map(pres =>
        pres.id === presentationId
          ? presentation
          : pres
      );
      
      return newData;
    }

    doStore(elemUpdate);
  }

  
  return (
    <>
        <Header />
        <div
          id="presentation-page"
          onClick={stopDragging}
        >
          <div id="presentation-header">
            <div>
              <button title="Add slide" className="normal-button" onClick={() => navigate(`/dashboard`)}>
                <FontAwesomeIcon icon={faArrowRightToBracket} size="2x" />
              </button>
              { presentation ?
                <div>
                    { editPresentation ?
                      <div id="presentation-details">
                        <div id="presentation-name">
                          <input type="text" value={editedName} onChange={(e) => setEditedName(e.target.value)} ></input>
                          <button title="Submit changes" className="normal-button" onClick={handleEditSubmit}>
                            <FontAwesomeIcon icon={faCircleCheck} size="2x" />
                          </button>
                        </div>
                        <input type="text" value={editedDescription} onChange={(e) => setEditedDescription(e.target.value)} ></input>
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
                  <button title="Add text" className="normal-button" onClick={() => {const newElem: SlideElementType = "TEXTBLOCK"; setElementCreation(newElem)}}>
                    <FontAwesomeIcon icon={faT} size="2x" />
                  </button>
                  <button title="Add image" className="normal-button" onClick={() => {const newElem: SlideElementType = "IMAGE"; setElementCreation(newElem)}}>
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
                  onMouseMove={(e) => {
                    if (dragging) {
                      
                    }

                  }}
                  // onMouseUp={() => {
                  //   setDraggingId(null);
                  //   setResizing(null);
                  // }}
                  >
                    {presentation && presentation.slides
                    .filter(sl => sl.number == slideNum && sl.elements)
                    .map(slide =>
                      slide.elements.map(element => {
                        if (element.elementType === "TEXTBLOCK") {
                          return (
                            <div
                              key={element.id}
                              style={{
                                position: "absolute",
                                left: `${element.x}%`,
                                top: `${element.y}%`,
                                width: `${element.width}%`,
                                height: `${element.height}%`,
                                zIndex: element.layer,
                                border: "1px solid rgba(0,0,0,0.2)",
                              }}
                              onMouseDown={(e) => startDrag(element, e)}
                              // onMouseUp={() => setDragging(null)}
                              onMouseMove={dragElement}
                              onDoubleClick={() => {
                                setElementCreation(element.elementType);
                                setEditElement(element);
                              }}
                            >
                              {["tl", "tr", "bl", "br"].map(corner => (
                                <div
                                  key={corner}
                                  style={{
                                    position: "absolute",
                                    width: 5,
                                    height: 5,
                                    background: "black",
                                    ...(corner === "tl" && { top: -4, left: -4 }),
                                    ...(corner === "tr" && { top: -4, right: -4 }),
                                    ...(corner === "bl" && { bottom: -4, left: -4 }),
                                    ...(corner === "br" && { bottom: -4, right: -4 }),
                                    cursor: "nwse-resize",
                                  }}
                                  onMouseDown={(e) => e.stopPropagation()}
                                />
                              ))}

                              <p
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  color: element.color || "#000",
                                  fontSize: element.fontSize || "1.0em",
                                  textAlign: "left",
                                  overflowY: "auto",
                                }}
                              >
                                {element.text}
                              </p>
                            </div>
                          );
                        }

                        if (element.elementType === "IMAGE" && element.image) {
                          return (
                            <img
                              key={element.id}
                              src={element.image}
                              alt={element.text || "My image"}
                              onDoubleClick={() => {
                                setElementCreation(element.elementType);
                                setEditElement(element);
                              }}
                              style={{
                                position: "absolute",
                                left: `${element.x}%`,
                                top: `${element.y}%`,
                                width: `${element.width}%`,
                                height: `${element.height}%`,
                                zIndex: element.layer,
                                border: "1px solid rgba(0,0,0,0.2)",
                              }}
                            />
                          );
                        }

                        return null;
                      })
                    )}
                  </div>
                }
              </div>
              <div id="slide-container-right">
                { presentation &&
                  <button title="Delete slide" className="normal-button" onClick={handleDeleteSlide}>
                    <FontAwesomeIcon icon={faTrashCan} size="2x" />
                  </button>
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
                    title="Previous slide"
                    key={slide.number}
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
          { elementCreation !== null &&
            <CreateElement
            presentationId={presentationId}
            slideNumber={slideNum}
            onClose={closeCreateElement}
            setPresentation={setPresentation}
            element={editElement}
            elementType={elementCreation}/>
          }
        </div>
    </>
  );
}

export default Presentation;