/**
 * Compresses an uploaded image file in the browser using a canvas so personal
 * photos stay crisp (up to maxWidth) while fitting comfortably in local storage.
 */
export async function compressImageFile(
  file: File,
  maxWidth = 1280,
  quality = 0.8
): Promise<{ dataUrl: string; approxBytes: number }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Berkas yang dipilih bukan gambar.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.readAsDataURL(file);
  });

  // Preserve small SVGs or GIFs without rasterizing
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return {
      dataUrl,
      approxBytes: Math.round((dataUrl.length * 3) / 4),
    };
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Gambar tidak dapat dimuat.'));
    image.src = dataUrl;
  });

  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const targetWidth = Math.max(1, Math.round(img.width * scale));
  const targetHeight = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      dataUrl,
      approxBytes: Math.round((dataUrl.length * 3) / 4),
    };
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  // Use JPEG for compact photographs unless the original has transparency (PNG/WebP)
  const outputType = file.type === 'image/png' ? 'image/jpeg' : 'image/jpeg';
  let compressed = canvas.toDataURL(outputType, quality);

  // If still large (> 350 KB base64), compress one step tighter
  if (compressed.length > 480000) {
    compressed = canvas.toDataURL('image/jpeg', 0.65);
  }

  return {
    dataUrl: compressed,
    approxBytes: Math.round((compressed.length * 3) / 4),
  };
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/')
  );
}

/**
 * Parses a standalone markdown-style image line `![alt caption](src)`.
 */
export function parseInlineImageBlock(
  paragraph: string
): { alt: string; src: string } | null {
  const trimmed = paragraph.trim();
  const match = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(trimmed);
  if (!match) return null;
  const alt = match[1].trim();
  const src = match[2].trim();
  if (!isValidImageUrl(src)) return null;
  return { alt, src };
}
