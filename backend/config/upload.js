import multer from "multer";
import os from "os";

const uploadDir = process.env.VERCEL ? os.tmpdir() : "uploads/";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqeName = Date.now() + "_" + file.originalname;
    cb(null, uniqeName);
  },
});

const upload = multer({
  storage,
});

export default upload;
