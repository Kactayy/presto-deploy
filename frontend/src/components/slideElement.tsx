import { type Element } from '../helpers/helper';


// type Drag = {
//   xOffset: Number,
//   yOffset: Number,
// }

function SlideElement({ element, children, editElement, startDrag, selectedElement, isSelected, startResize }: { element: Element; children: React.ReactNode; editElement: () => void; startDrag: (element: any, e: React.MouseEvent<HTMLDivElement>) => void; selectedElement: () => void; isSelected: () => boolean; startResize: (element: Element, corner: "br" | "tl" | "tr" | "bl", e: React.MouseEvent) => void }) {
  

  return (
    <div
      key={element.id}
      className="slide-element"
      style={{
        position: "absolute",
        left: `${element.x}%`,
        top: `${element.y}%`,
        width: `${element.width}%`,
        height: `${element.height}%`,
        zIndex: element.layer,
        border: "1px solid rgba(0,0,0,0.2)",
      }}
      onMouseDown={(e) => { startDrag(element, e); }}
      // onMouseUp={() => setDragging(null)}
      onClick={(e) => { e.stopPropagation(); selectedElement(); }}
      onDoubleClick={editElement}
    >
      {isSelected() && (["tl", "tr", "bl", "br"] as const).map((corner) => (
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
        onMouseDown={(e) => {
          e.stopPropagation();

          console.log('ondown in corner');

          startResize(element, corner, e);
          
        }}
      />
      ))}
      { children }
    </div>
  )
}

export default SlideElement;
