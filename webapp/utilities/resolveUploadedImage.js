import path from 'path';

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const VALID_IMAGE =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\.(jpg|jpeg|png)$/;

export function resolveUploadedImage(image) {
  if (typeof image !== 'string' || !VALID_IMAGE.test(image)) {
    throw new Error('Invalid image reference');
  }
  if (path.basename(image) !== image) {
    throw new Error('Invalid image reference');
  }
  const resolved = path.join(UPLOADS_DIR, image);
  if (path.dirname(resolved) !== UPLOADS_DIR) {
    throw new Error('Invalid image reference');
  }
  return resolved;
}
