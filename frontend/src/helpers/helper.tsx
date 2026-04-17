

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });
};

export type Presentation = {
  id: string,
  name: string;
  description: string;
  thumbnail: string,
  slides: Slide[];
};

export type Slide = {
  number: number,
  elements: SlideElement[],
};

export type SlideElement = {
  id: string,
  elementType: SlideElementType,
  text: string | undefined,
  image: string | undefined,
  width: number,
  height: number,
  x: number,
  y: number,
  layer: number,
  fontSize: number | undefined,
  color: string,
};

// export const SlideElementType = {
//   TEXTBLOCK: 0,
//   IMAGE: 1,
//   VIDEO: 2,
//   CODE: 3,
// };
 
export type SlideElementType = "TEXTBLOCK" | "IMAGE" | "VIDEO" | "CODE";