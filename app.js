import "dotenv/config";
import express from "express";
import morgan from "morgan";
import pool from "./db.js";
import movieRouter from "./routes/movies.js";
import notFoundHandler from "./middleware/notFoundHandler.js";
import errorHandler from "./middleware/errorHandler.js";
import authRouter from "./routes/auth.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(morgan("dev"));
app.use(express.json());

app.get("/health/database", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT NOW() AS database_time");

    res.json({
      status: "ok",
      databaseTime: result.rows[0].database_time,
    });
  } catch (error) {
    next(error);
  }
});

app.use("/movies", movieRouter);
app.use("/auth", authRouter);

app.use((err, req, res, next) => {
  console.error(err);

  if (err.code === "22P02") {
    return res.status(400).json({ error: "Invalid input syntax" });
  }

  res.status(500).json({ error: "Internal server error" });
});

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

