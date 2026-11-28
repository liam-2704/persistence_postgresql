import * as movieModel from "../models/movieModel.js";

function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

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

export async function getMovies(req, res, next) {
  try {
    const { director, year, sortBy } = req.query;
    const filters = { director, sortBy };

    if (year !== undefined) {
      const parsedYear = Number(year);
      if (!Number.isInteger(parsedYear)) {
        return res.status(400).json({ error: "year must be an integer" });
      }
      filters.year = parsedYear;
    }

    const movies = await movieModel.findAll(filters);
    res.json(movies);
  } catch (error) {
    next(error);
  }
}

export async function getMovieById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid movie ID" });
    }

    const movie = await movieModel.findById(id);
    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }

    res.json(movie);
  } catch (error) {
    next(error);
  }
}

export async function addMovie(req, res, next) {
  try {
    const validationError = validateMovie(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const { title, director, year } = req.body;
    const created = await movieModel.create({
      title: title.trim(),
      director: director.trim(),
      year: Number(year),
    });

    res.location(`${req.baseUrl}/${created.id}`);
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
}

export async function replaceMovie(req, res, next) {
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
    const updated = await movieModel.replace(id, {
      title: title.trim(),
      director: director.trim(),
      year: Number(year),
    });

    if (!updated) {
      return res.status(404).json({ error: "Movie not found" });
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
}

export async function updateMovie(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid movie ID" });
    }

    const body = req.body && typeof req.body === "object" ? req.body : {};
    const updates = {};

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || body.title.trim() === "") {
        return res.status(400).json({ error: "title must be a non-empty string" });
      }
      updates.title = body.title.trim();
    }

    if (body.director !== undefined) {
      if (typeof body.director !== "string" || body.director.trim() === "") {
        return res.status(400).json({ error: "director must be a non-empty string" });
      }
      updates.director = body.director.trim();
    }

    if (body.year !== undefined) {
      const parsedYear = Number(body.year);
      if (!Number.isInteger(parsedYear) || parsedYear < 1888 || parsedYear > 2100) {
        return res.status(400).json({ error: "year must be a valid integer" });
      }
      updates.year = parsedYear;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        error: "Request body must include at least one valid field (title, director, year)",
      });
    }

    const updated = await movieModel.update(id, updates);
    if (!updated) {
      return res.status(404).json({ error: "Movie not found" });
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
}

export async function deleteMovie(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid movie ID" });
    }

    const deleted = await movieModel.remove(id);
    if (!deleted) {
      return res.status(404).json({ error: "Movie not found" });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}