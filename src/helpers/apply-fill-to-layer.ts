export function applyFillToLayer(
  original: ImageData,
  filled: ImageData,
  activeLayer: ImageData,
): ImageData {
  for (let i = 0; i < original.data.length; i += 4) {
    if (
      original.data[i] !== filled.data[i] ||
      original.data[i + 1] !== filled.data[i + 1] ||
      original.data[i + 2] !== filled.data[i + 2] ||
      original.data[i + 3] !== filled.data[i + 3]
    ) {
      activeLayer.data.set(filled.data.subarray(i, i + 4), i);
      activeLayer.data[i + 3] = 255;
    }
  }
  return activeLayer;
}
