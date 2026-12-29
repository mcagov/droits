import fs from 'fs';
import { allWreckMaterialsHaveImages } from './allWreckMaterialsHaveImages';

jest.mock('fs', () => {
  const actual = jest.requireActual('fs');
  return {
    ...actual,
    promises: {
      ...actual.promises,
      access: jest.fn(),
    },
  };
});

// Genuine upload filenames are `${uuidv4()}${ext}` (see property-form-image-upload.js).
const IMG_A = '11111111-1111-4111-8111-111111111111.jpg';
const IMG_B = '22222222-2222-4222-8222-222222222222.png';
const IMG_C = '33333333-3333-4333-8333-333333333333.jpeg';

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  fs.promises.access.mockResolvedValue(undefined);
});

afterEach(() => {
  console.warn.mockRestore();
});

describe('allWreckMaterialsHaveImages', () => {
  describe('image property type check', () => {
    it('returns true when all items have a valid upload image', async () => {
      const obj = {
        a: { image: IMG_A },
        b: { image: IMG_B },
      };
      await expect(allWreckMaterialsHaveImages(obj)).resolves.toBe(true);
    });

    it('returns false when any item has no image property', async () => {
      const obj = {
        a: { image: IMG_A },
        b: { name: 'no image here' },
      };
      await expect(allWreckMaterialsHaveImages(obj)).resolves.toBe(false);
    });

    it('returns false when image is null', async () => {
      const obj = { a: { image: null } };
      await expect(allWreckMaterialsHaveImages(obj)).resolves.toBe(false);
    });

    it('returns false when image is a number', async () => {
      const obj = { a: { image: 42 } };
      await expect(allWreckMaterialsHaveImages(obj)).resolves.toBe(false);
    });

    it('returns false when image is an object', async () => {
      const obj = { a: { image: { url: 'photo.jpg' } } };
      await expect(allWreckMaterialsHaveImages(obj)).resolves.toBe(false);
    });

    it('returns true for an empty object', async () => {
      await expect(allWreckMaterialsHaveImages({})).resolves.toBe(true);
    });

    it('does not touch the filesystem when an image is not a string', async () => {
      const obj = { a: { image: null } };
      await allWreckMaterialsHaveImages(obj);
      expect(fs.promises.access).not.toHaveBeenCalled();
    });
  });

  describe('file existence check', () => {
    it('returns true when every image file exists on disk', async () => {
      const obj = {
        a: { image: IMG_A },
        b: { image: IMG_B },
      };
      await expect(allWreckMaterialsHaveImages(obj)).resolves.toBe(true);
      expect(fs.promises.access).toHaveBeenCalledTimes(2);
    });

    it('resolves each image path against the uploads directory', async () => {
      const obj = { a: { image: IMG_A } };
      await allWreckMaterialsHaveImages(obj);
      const [calledPath] = fs.promises.access.mock.calls[0];
      expect(calledPath).toMatch(
        new RegExp(`uploads[\\\\/]${IMG_A.replace('.', '\\.')}$`),
      );
    });

    it('returns false when an image file is missing from disk', async () => {
      fs.promises.access.mockRejectedValueOnce(
        Object.assign(new Error('ENOENT'), { code: 'ENOENT' }),
      );
      const obj = { a: { image: IMG_A } };
      await expect(allWreckMaterialsHaveImages(obj)).resolves.toBe(false);
    });

    it('returns false on the first missing file and stops checking', async () => {
      fs.promises.access
        .mockResolvedValueOnce(undefined)
        .mockRejectedValueOnce(
          Object.assign(new Error('ENOENT'), { code: 'ENOENT' }),
        );
      const obj = {
        a: { image: IMG_A },
        b: { image: IMG_B },
        c: { image: IMG_C },
      };
      await expect(allWreckMaterialsHaveImages(obj)).resolves.toBe(false);
      expect(fs.promises.access).toHaveBeenCalledTimes(2);
    });
  });

  describe('path validation (security)', () => {
    it.each([
      ['relative traversal', '../../../etc/passwd'],
      ['absolute path', '/etc/passwd'],
      ['app secrets file', '../.env.json'],
      ['non-upload filename', 'photo1.jpg'],
      ['wrong extension', '44444444-4444-4444-4444-444444444444.svg'],
      ['embedded separator', 'subdir/11111111-1111-4111-8111-111111111111.jpg'],
    ])('rejects %s without touching the filesystem', async (_label, image) => {
      const obj = { a: { image } };
      await expect(allWreckMaterialsHaveImages(obj)).resolves.toBe(false);
      expect(fs.promises.access).not.toHaveBeenCalled();
    });
  });
});
