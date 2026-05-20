import express from "express";
import { camelCaseMiddleware } from "./middleware/snakeToCamelParser.js";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import authRoutes from "./routes/auth.js";
import courseRoutes from "./routes/courses.js";
import userRoutes from "./routes/users.js";
import uploadRouter from "./routes/upload.js";
import enrollmentsRouter from "./routes/enrollments.js";
import organizationRouter from "./routes/organizations.js";
import groupRouter from "./routes/groups.js";
import diagnosticRouter from "./routes/diagnostic.js";
import lessonsRouter from "./routes/lessons.js";
import invitationsRouter from "./routes/invitations.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
app.use(camelCaseMiddleware);

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/user", userRoutes);
app.use("/api/upload", uploadRouter);
app.use("/api/enrollments", enrollmentsRouter);
app.use("/api/organizations", organizationRouter);
app.use("/api/groups", groupRouter);
app.use("/api/diagnostic", diagnosticRouter);
app.use("/api/lessons", lessonsRouter);
app.use("/api/invitations", invitationsRouter);
// Absolute path anchored to this file's directory — works regardless of CWD
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});
