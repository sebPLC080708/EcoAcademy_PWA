import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const __filename = fileURLToPath(import.meta.url); // ruta absoluta a upload.js
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${req.user.id}_ProfilePicture${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Solo se permiten imagenes JPG, PNG o WebP"), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB max
});

router.post("/", requireAuth, upload.single("profileImg"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No se recibio ningun archivo" });
  }

  const url = `${process.env.BASE_URL}/uploads/${req.file.filename}`;
  return res.json({ url });
});

// Error handler — must have 4 parameters for Express to treat it as an error handler
router.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    // Known multer errors (file too large, wrong field name, etc.) → 400
    return res.status(400).json({ error: err.message });
  }
  console.error("Upload error:", err.message);
  return res.status(500).json({ error: err.message });
});

export default router;
