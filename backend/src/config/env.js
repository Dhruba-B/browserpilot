export const env = {
    port: process.env.PORT || 5000,

    ollama: {
        model: process.env.OLLAMA_MODEL || "qwen2.5:3b",
        baseUrl: process.env.OLLAMA_BASE_URL,
    },

    database: {
        databaseUrl: process.env.DATABASE_URL,
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT || 5432),
        name: process.env.DB_NAME || "browserpilot",
        user: process.env.DB_USER || "postgres",
        password: process.env.DB_PASSWORD || "postgres",
    },
};
