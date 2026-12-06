"use client";

import { brand } from "@/brand";

const MAX_WIDTH = 900;
/** Height of the JPEG copy used by link previews (see src/lib/og.tsx). */
const PREVIEW_HEIGHT = 315;

export type PreparedPhoto = {
  file: Blob;
  extension: "webp" | "png";
  width: number;
  height: number;
  /** Flattened on the wall colour, for link previews that cannot read WebP. */
  preview: Blob;
  /** For showing the photo in the form before it is uploaded. */
  url: string;
  /** False when nothing is see-through, so the background was probably not removed. */
  looksCutOut: boolean;
};

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Share of the photo that is see-through. A photo with its background still on has none. */
function transparentShare(context: CanvasRenderingContext2D, width: number, height: number) {
  const { data } = context.getImageData(0, 0, width, height);
  let clear = 0;
  for (let index = 3; index < data.length; index += 16) if (data[index] < 20) clear += 1;
  return clear / (data.length / 16);
}

/** Shrinks a cut-out to the site's size, as WebP where the browser can make it. */
export async function preparePhoto(input: File): Promise<PreparedPhoto> {
  const bitmap = await createImageBitmap(input);
  const scale = Math.min(1, MAX_WIDTH / bitmap.width);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(bitmap, 0, 0, width, height);
  const looksCutOut = transparentShare(context, width, height) > 0.05;

  // Older Safari cannot encode WebP and quietly returns PNG instead.
  const webp = await canvasBlob(canvas, "image/webp", 0.85);
  const file = webp?.type === "image/webp" ? webp : await canvasBlob(canvas, "image/png", 1);
  if (!file) throw new Error("This browser could not process the photo.");

  const previewCanvas = document.createElement("canvas");
  previewCanvas.height = PREVIEW_HEIGHT;
  previewCanvas.width = Math.round((width * PREVIEW_HEIGHT) / height);
  const previewContext = previewCanvas.getContext("2d")!;
  previewContext.fillStyle = brand.palette.wall;
  previewContext.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
  previewContext.drawImage(bitmap, 0, 0, previewCanvas.width, previewCanvas.height);
  const preview = await canvasBlob(previewCanvas, "image/jpeg", 0.85);
  if (!preview) throw new Error("This browser could not process the photo.");

  bitmap.close();
  return {
    file,
    extension: file.type === "image/webp" ? "webp" : "png",
    width,
    height,
    preview,
    url: URL.createObjectURL(file),
    looksCutOut,
  };
}
