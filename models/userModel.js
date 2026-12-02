import pool from "../db.js";

export async function findByEmail(email) {
    const result = await pool.query (
        `
        SELECT
            id,
            email,
            password_hash,
            role,
            created_at,
        FROM users
        WHERE LOWER(email) = LOWER($1)
        `,
        [email]
    );

    return results.rows[0] || null;
}

export async function create ({email, passwordHash, role = "user"}) {
    const result = await pool.query (
        `
            INSERT INTO users (
                email,
                password_hash,
                role
            )
            VALUES ($1, $2, $3)
            RETURNING
                id,
                email,
                role,
                created_at
            `,
        [email, passwordHash, role]
    );

    return result.rows[0];
}