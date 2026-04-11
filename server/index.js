import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";
import courseRoutes from "./routes/courses.js";
import userRoutes from "./routes/users.js";
import uploadRouter from "./routes/upload.js";
import enrollmentsRouter from "./routes/enrollments.js";
import organizationRouter from "./routes/organizations.js";
import groupRouter from "./routes/groups.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: "http://localhost:5173" })); //Permite que React Router haga requests, si no, las bloquearia
app.use(express.json()); //Pasa el body de requests GET / POST a req.body

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/user", userRoutes);
app.use("/api/upload", uploadRouter);
app.use("/api/enrollments", enrollmentsRouter);
app.use("/api/organizations", organizationRouter);
app.use("/api/groups", groupRouter);
app.use("/uploads", express.static("server/uploads"));

app.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});
