import multer from "multer";
import { HttpError } from "./errorHandler.js";
import cloudinary from "../config/cloudinary.js";
import {CloudinaryStorage} from "multer-storage-cloudinary"

const roomStorage = new CloudinaryStorage({
  cloudinary,
  params : {
    folder : "room_pictures", // Store in a specific folder
    allowed_formats : ["jpg","png","jpeg"], // optional format restriction
    public_id : () => `room_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
  },
})

const roomUpload = multer({
  storage : roomStorage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }, // 5 MB, one file
  fileFilter: (req, file, cb) =>
    ["image/jpeg", "image/png"].includes(file.mimetype)
      ? cb(null, true)
      : cb(new HttpError(400, "Only JPG or PNG images are allowed")),
});
export default roomUpload;