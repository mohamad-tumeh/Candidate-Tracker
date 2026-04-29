import { create_app } from "./app";
import { env } from "./lib/env";
import { pool } from "./lib/db";

const app = create_app();

const start = async (): Promise<void> => {
  try {
    await app.listen({
      host: "0.0.0.0",
      port: env.PORT
    });
  } catch (error) {
    app.log.error(error);
    await pool.end();
    process.exit(1);
  }
};

void start();
