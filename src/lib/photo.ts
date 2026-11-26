// Turns a chosen photo into a small square JPEG (about 10 KB) on the phone, so a profile
// photo uploads fast and fits on every card, saved contact and vCard.
//
// A full-size camera photo (48 megapixels on recent iPhones) can be more than a phone's browser
// will draw: nothing lands on the canvas, and what came out was a plain black square, saved as
// if it were the photo. So the photo is opened small where the browser can do that (it shrinks
// while it decodes), the result is looked at, and a picture that came out empty is never saved.
const failed =
  "Wasl couldn't read that photo. Try another one, or a screenshot of it.";

type Opened = {
  image: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
};

// opened already shrunk: the browser never holds the full-size picture
async function openSmall(file: File, size: number): Promise<Opened | null> {
  if (typeof createImageBitmap !== "function") return null;
  try {
    const bitmap = await createImageBitmap(file, {
      resizeWidth: size * 3,
      resizeQuality: "high",
      imageOrientation: "from-image",
    });
    return {
      image: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      close: () => bitmap.close(),
    };
  } catch {
    return null;
  }
}
// the plain way, for browsers that can't shrink while opening
async function openWhole(file: File): Promise<Opened | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error(failed));
      i.src = url;
    });
    // wait until it is really decoded, so the draw below has something to draw
    await img.decode?.().catch(() => {});
    return {
      image: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      close: () => URL.revokeObjectURL(url),
    };
  } catch {
    URL.revokeObjectURL(url);
    return null;
  }
}
// The middle square of the photo, on white (so a see-through logo doesn't turn black).
// Returns null when what was drawn is one plain colour: the photo didn't come through.
function squareOf(opened: Opened, size: number): HTMLCanvasElement | null {
  if (!opened.width || !opened.height) return null;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("This browser can't resize photos.");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  const side = Math.min(opened.width, opened.height);
  ctx.drawImage(
    opened.image,
    (opened.width - side) / 2,
    (opened.height - side) / 2,
    side,
    side,
    0,
    0,
    size,
    size,
  );
  const { data } = ctx.getImageData(0, 0, size, size);
  let darkest = 255;
  let lightest = 0;
  for (let i = 0; i < data.length; i += 4 * 5) {
    const light = (data[i] * 2 + data[i + 1] * 5 + data[i + 2]) >> 3;
    if (light < darkest) darkest = light;
    if (light > lightest) lightest = light;
  }
  return lightest - darkest < 8 ? null : canvas;
}

export async function squarePhoto(file: File, size = 192): Promise<string> {
  if (!file.type.startsWith("image/"))
    throw new Error("Please choose a photo.");
  for (const open of [() => openSmall(file, size), () => openWhole(file)]) {
    const opened = await open();
    if (!opened) continue;
    try {
      const canvas = squareOf(opened, size);
      if (!canvas) continue;
      for (const quality of [0.82, 0.7, 0.55]) {
        const data = canvas.toDataURL("image/jpeg", quality);
        if (data.length < 50000) return data;
      }
      throw new Error("Please choose a smaller photo.");
    } finally {
      opened.close();
    }
  }
  throw new Error(failed);
}
