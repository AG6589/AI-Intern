import { Router } from 'express';
import multer from 'multer';
import { importCSV } from '../controllers/importController';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/', upload.single('file'), importCSV);

export default router;
