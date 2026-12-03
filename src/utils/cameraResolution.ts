/**
 * Picks the highest-resolution 16:9 picture size from `getAvailablePictureSizesAsync()`,
 * falling back to the largest overall resolution if no 16:9 size is available.
 */
export function pickBestPictureSize(sizes: string[]): string | undefined {
  const parsed = sizes
    .map((raw) => {
      const [wStr, hStr] = raw.split('x');
      const w = Number(wStr);
      const h = Number(hStr);
      if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
        return null;
      }
      const longSide = Math.max(w, h);
      const shortSide = Math.min(w, h);
      return {
        raw,
        pixels: w * h,
        is16by9: Math.abs(longSide / shortSide - 16 / 9) < 0.06,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  if (parsed.length === 0) return undefined;

  const sixteenByNine = parsed
    .filter((item) => item.is16by9)
    .sort((a, b) => b.pixels - a.pixels);

  if (sixteenByNine.length > 0) {
    return sixteenByNine[0].raw;
  }

  return parsed.sort((a, b) => b.pixels - a.pixels)[0].raw;
}

