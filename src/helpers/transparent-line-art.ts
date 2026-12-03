export function makeLineArtTransparent(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) {
    const luminance =
      0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    data[i + 3] = Math.round((data[i + 3] * (255 - luminance)) / 255);
    data[i] = 0;
    data[i + 1] = 0;
    data[i + 2] = 0;
  }
}
