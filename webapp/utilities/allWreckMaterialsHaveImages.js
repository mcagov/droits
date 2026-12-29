import fs from 'fs';

import { resolveUploadedImage } from './resolveUploadedImage';

export const allWreckMaterialsHaveImages = async (obj) => {
  for (let key in obj) {
    try {
      const filePath = resolveUploadedImage(obj[key].image);
      await fs.promises.access(filePath, fs.constants.F_OK);
    } catch (error) {
      console.warn('Invalid or missing wreck material image:', error.message);
      return false;
    }
  }

  return true;
};
  
