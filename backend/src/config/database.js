import pg from "pg";
import { env } from "./env.js";

const { Pool } = pg;

console.log("Connecting to database with URL:", env.database.databaseUrl);
export const pool = new Pool({
    connectionString: env.database.databaseUrl,
});

export const query = async (text, params = []) => {
    return pool.query(text, params);
};

export const withTransaction = async (callback) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const result = await callback(client);

        await client.query("COMMIT");

        return result;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};
