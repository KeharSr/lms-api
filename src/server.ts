import "dotenv/config";
import express from "express";
import "./database/db.js";
import "./database/redis.js";
import authRouter from "./routes/user.routes.js";
import courseRouter from "./routes/course.routes.js";

const app = express();

const port = process.env.port;

app.use(express.json());

app.listen(port, () => {
  console.log(`Server is running in ${port}`);
});

app.get("/", (req, res) => {
  return res.status(201).json({
    message: "Server is up and running",
  });
});

app.use("/api/auth", authRouter);
app.use("/api", courseRouter);

export default app;
