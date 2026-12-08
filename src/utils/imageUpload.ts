const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.84;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageFromObjectUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unsupported or unreadable image file.'));
    img.src = url;
  });
}

/**
 * Downscales and compresses uploaded photos so all invitation slots
 * fit cleanly in browser localStorage and render crisply.
 */
export async function processUploadedImage(file: File): Promise<string> {
  const isImageMime = file.type.startsWith('image/');
  const isImageExt = /\.(jpe?g|png|webp|gif|avif|svg|bmp)$/i.test(file.name);
  if (!isImageMime && !isImageExt) {
    throw new Error('Please choose an image file (JPG, PNG, or WebP).');
  }

  if (file.type === 'image/svg+xml') {
    if (file.size > 512 * 1024) {
      throw new Error('SVG files must be smaller than 512 KB.');
    }
    return readFileAsDataUrl(file);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageFromObjectUrl(objectUrl);
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;

    if (!width || !height) {
      throw new Error('Could not determine image dimensions.');
    }

    const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return readFileAsDataUrl(file);
    }

    // Fill warm ivory paper background in case PNG has alpha
    ctx.fillStyle = '#F7F1E6';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
  } catch (err) {
    if (file.size <= 1.5 * 1024 * 1024) {
      return readFileAsDataUrl(file);
    }
    throw err instanceof Error ? err : new Error('Failed to process image.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
