import { Router } from 'express';
import multer from 'multer';
import { cloudinary } from '../config/cloudinary.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Store file in memory to upload to Cloudinary
const storage = multer.memoryStorage();
const upload = multer({ 
  storage, 
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit is usually enough for images
});

router.post('/', authenticate, upload.single('image'), async (req: any, res: any) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No image provided' });
    }

    // Convert buffer to data URI to upload to Cloudinary directly
    const b64 = Buffer.from(req.file.buffer).toString('base64');
    let dataURI = 'data:' + req.file.mimetype + ';base64,' + b64;
    
    const result = await cloudinary.uploader.upload(dataURI, {
      folder: 'devbrain',
      resource_type: 'auto'
    });

    res.json({ success: true, url: result.secure_url });
  } catch (error: any) {
    console.error('Upload Error:', error);
    res.status(500).json({ success: false, error: error.message || 'Image upload failed' });
  }
});

export default router;
