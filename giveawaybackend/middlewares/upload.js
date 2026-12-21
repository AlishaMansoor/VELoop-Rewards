import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../utils/cloudinaryconfig.js';

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'VELoop',
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    transformation: [{ width: 1000, height: 1000, crop: 'limit' }],
  },
});

const uploadInstance = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const wrapMulterCallback = (multerMiddleware, req, res, next) => {
  multerMiddleware(req, res, (err) => {
    if (err) {
      console.error('--- Multer Middleware Error ---', err);
      return res.status(400).json({
        success: false,
        error: 'MULTER_ERROR',
        message: err.message,
      });
    }

    // console.log('--- Multer Passed Successfully ---');
    // console.log('req.body keys:', Object.keys(req.body));
    // console.log('req.file exists:', !!req.file);
    // console.log('req.files count:', Array.isArray(req.files) ? req.files.length : 0);

    next();
  });
};




const upload = {
  single: (fieldName) => (req, res, next) =>
    wrapMulterCallback(uploadInstance.single(fieldName), req, res, next),

  any: (maxCount = 10) => (req, res, next) =>
    wrapMulterCallback(
      (innerReq, innerRes, cb) => {
        uploadInstance.any()(innerReq, innerRes, (err) => {
          if (!err && Array.isArray(innerReq.files) && innerReq.files.length > maxCount) {
            return cb(new Error(`Too many files uploaded. Maximum allowed is ${maxCount}.`));
          }
          cb(err);
        });
      },
      req,
      res,
      next
    ),
};

export default upload;