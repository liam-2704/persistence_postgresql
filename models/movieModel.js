import pool from "../db.js";

const SORT_COLUMNS = {
  id: "id",
  year: "release_year",
  title: "title",
};

const ALLOWED_PATCH_FIELDS = {
  title: "title",
  director: "director",
  year: "release_year",
};

export async function findAll({ director, year, sortBy } = {}) {
  const conditions = [];
  const values = [];

  if (director) {
    values.push(`%${director}%`);
    conditions.push(`director ILIKE $${values.length}`);
  }

  if (year !== undefined) {
    values.push(year);
    conditions.push(`release_year = $${values.length}`);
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
  return result.rows;
}

export async function findById(id) {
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

  return result.rows[0] || null;
}

export async function create({ title, director, year }) {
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

  return result.rows[0];
}

export async function replace(id, { title, director, year }) {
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

  return result.rows[0] || null;
}

export async function update(id, updates) {
  const setClauses = [];
  const values = [];

  for (const [key, value] of Object.entries(updates || {})) {
    if (Object.prototype.hasOwnProperty.call(ALLOWED_PATCH_FIELDS, key)) {
      const columnName = ALLOWED_PATCH_FIELDS[key];
      values.push(value);
      setClauses.push(`${columnName} = $${values.length}`);
    }
  }

  if (setClauses.length === 0) {
    return null;
  }

  values.push(id);

  const result = await pool.query(
    `
      UPDATE movies
      SET ${setClauses.join(", ")}
      WHERE id = $${values.length}
      RETURNING
          id,
          title,
          director,
          release_year AS year
    `,
    values
  );

  return result.rows[0] || null;
}

export async function remove(id) {
  const result = await pool.query(
    `
      DELETE FROM movies
      WHERE id = $1
      RETURNING id
    `,
    [id]
  );

  return result.rows[0] || null;
}

export async function findByEmail(email) {
  const result = await pool.query (
    `
      SELECT
          id,
          email,
          password_hash,
          role,
          created_at
      FROM users
      WHERE LOWER(email) = LOWER($1)
      `,
      [email]
  );

  return result.rows[0] || null;
}