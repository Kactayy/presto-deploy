

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });
};

export const urlToBase64 = async (url: string): Promise<string> => {
  const res = await fetch(url);
  const blob = await res.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
  });
};

export const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max);

export type Presentation = {
  id: string,
  name: string;
  description: string;
  thumbnail: string,
  slides: Slide[];
};

export type Slide = {
  number: number,
  backgroundColor: string | undefined,
  backgroundImage: string | undefined,
  image: string | undefined,
  elements: Element[],
};

export type Element = {
  id: string,
  elementType: ElementType,
  text: string | undefined,
  image: string | undefined,
  width: number,
  height: number,
  x: number,
  y: number,
  layer: number,
  fontSize: number | undefined,
  fontFamily: string | undefined,
  color: string,
};

export type StoreData = {
  store: {
    presentations: Presentation[];
  }
};

// export const SlideElementType = {
//   TEXTBLOCK: 0,
//   IMAGE: 1,
//   VIDEO: 2,
//   CODE: 3,
// };
 
export type ElementType = "TEXTBLOCK" | "IMAGE" | "VIDEO" | "CODE";