import * as movieModel from "../models/movieModel.js";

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
    const id = res.locals.movieId;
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
    const { title, director, year } = req.body;
    const created = await movieModel.create({ title, director, year });

    res.location(`${req.baseUrl}/${created.id}`);
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
}

export async function replaceMovie(req, res, next) {
  try {
    const id = res.locals.movieId;
    const { title, director, year } = req.body;
    const updated = await movieModel.replace(id, { title, director, year });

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
    const id = res.locals.movieId;
    const updated = await movieModel.update(id, req.body);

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
    const id = res.locals.movieId;
    const deleted = await movieModel.remove(id);

    if (!deleted) {
      return res.status(404).json({ error: "Movie not found" });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}