import multer from "multer";
import path from "path";
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "../config/r2.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Solo se permiten imagenes JPG, PNG o WebP"), false);
    }
  },
  limits: { fileSize: 2 * 1024 * 1024 },
});

router.post("/", requireAuth, upload.single("profileImg"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No se recibio ningun archivo" });
  }

  const ext = path.extname(req.file.originalname);
  const key = `${req.user.id}_ProfilePicture${ext}`;

  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
      }),
    );

    const url = `${process.env.R2_PUBLIC_URL}/${key}`;
    return res.json({ url });
  } catch (err) {
    console.error("R2 upload error:", err);
    return res.status(500).json({ error: "Error al subir imagen" });
  }
});

router.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }
  console.error("Upload error:", err.message);
  return res.status(500).json({ error: err.message });
});

export default router;
