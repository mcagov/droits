import fs from 'fs';

import { resolveUploadedImage } from '../../../utilities';

export default function (app) {
  app.post('/report/property-form-image-delete/:prop_id', function (req, res) {
    const id = req.params.prop_id;

    const forbiddenKeys = ['__proto__', 'constructor', 'prototype'];
    if (forbiddenKeys.includes(id)) {
      return res.sendStatus(403);
    }

    const propertyEntry = req.session.data.property[id];
    if (!propertyEntry) {
      return res.sendStatus(404);
    }

    const image = propertyEntry.image;
    if (image) {
      let safePath;
      try {
        safePath = resolveUploadedImage(image);
      } catch (e) {
        return res.sendStatus(400);
      }
      fs.unlink(safePath, (err) => {
        if (err) console.log(err);
        else {
          console.log(`\nDeleted file @ ${safePath}`);
        }
      });
    }

    propertyEntry.image = '';
    req.session.save();
    return res.json();
  });
}
