/** Where an uploaded photo's link-preview JPEG lives: next to the photo itself. */
export const previewPathFor = (path: string) => path.replace(/\.\w+$/, ".og.jpg");
