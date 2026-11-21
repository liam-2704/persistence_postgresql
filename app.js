require("dotenv").config();

const express = require("express");
const morgan = require("morgan");
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(morgan("dev"));
app.use(express.json());


function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

app.get("/health/database", async (req, res, next) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS database_time"
        );

        res.json({
            status: "ok",
            databaseTime: result.rows[0].database_time
        });
    } catch (error) {
        next(error);
    }
});

const SORT_COLUMNS = {
  id: "id",
  year: "release_year",
  title: "title",
};

//5.1
app.get("/movies", async (req, res, next) => {
  try {
    const { director, year, sortBy } = req.query;

    const conditions = [];
    const values = [];

    if (director) {
      values.push(`%${director}%`);
      conditions.push(`director ILIKE $${values.length}`);
    }

    if (year !== undefined) {
      const parsedYear = Number(year);
      if (!Number.isInteger(parsedYear)) {
        return res.status(400).json({ error: "year must be an integer" });
      }
      values.push(parsedYear);
      conditions.push(`release_year >= $${values.length}`);
    }

    let sql = `
      SELECT
        id,
        title,
        director,
        release_year AS year
      FROM movies
    `;

    if (conditions.length > 0) {
      sql += ` WHERE ${conditions.join(" AND ")}`;
    }

    const orderColumn = SORT_COLUMNS[sortBy] || "id";
    sql += ` ORDER BY ${orderColumn}`;

    const result = await pool.query(sql, values);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});



// 5.2 
app.get("/movies/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid movie ID" });
    }

    const result = await pool.query(
      `
        SELECT
            id,
            title,
            director,
            release_year AS year
        FROM movies
        WHERE id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Movie not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

function validateMovie(body) {
  if (!body || typeof body !== "object") {
    return "Request body must be a JSON object";
  }

  const { title, director, year } = body;

  if (typeof title !== "string" || title.trim() === "") {
    return "title is required and must be a non-empty string";
  }

  if (typeof director !== "string" || director.trim() === "") {
    return "director is required and must be a non-empty string";
  }

  const parsedYear = Number(year);
  if (!Number.isInteger(parsedYear) || parsedYear < 1888 || parsedYear > 2100) {
    return "year must be a valid integer";
  }

  return null;
}

// 5.3 
app.post("/movies", async (req, res, next) => {
  try {
    const validationError = validateMovie(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const { title, director, year } = req.body;

    const result = await pool.query(
      `
        INSERT INTO movies (
            title,
            director,
            release_year
        )
        VALUES ($1, $2, $3)
        RETURNING
            id,
            title,
            director,
            release_year AS year
      `,
      [title, director, year]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// 5.4 
app.put("/movies/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid movie ID" });
    }

    const validationError = validateMovie(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const { title, director, year } = req.body;

    const result = await pool.query(
      `
        UPDATE movies
        SET
            title = $1,
            director = $2,
            release_year = $3
        WHERE id = $4
        RETURNING
            id,
            title,
            director,
            release_year AS year
      `,
      [title, director, year, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Movie not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// 5.5
const allowedFields = {
  title: "title",
  director: "director",
  year: "release_year",
};

app.patch("/movies/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid movie ID" });
    }

    const updates = [];
    const values = [];

    for (const [key, value] of Object.entries(req.body || {})) {
      if (Object.prototype.hasOwnProperty.call(allowedFields, key)) {
        const columnName = allowedFields[key];
        values.push(value);
        updates.push(`${columnName} = $${values.length}`);
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({
        error: "Request body must include at least one valid field (title, director, year)",
      });
    }

    values.push(id);

    const result = await pool.query(
      `
        UPDATE movies
        SET ${updates.join(", ")}
        WHERE id = $${values.length}
        RETURNING
            id,
            title,
            director,
            release_year AS year
      `,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Movie not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// 5.6
app.delete("/movies/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid movie ID" });
    }

    const result = await pool.query(
      `
        DELETE FROM movies
        WHERE id = $1
        RETURNING id
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Movie not found" });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// 5.7
app.use((err, req, res, next) => {
  console.error(err);

  if (err.code === "22P02") {
    return res.status(400).json({ error: "Invalid input syntax" });
  }

  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});