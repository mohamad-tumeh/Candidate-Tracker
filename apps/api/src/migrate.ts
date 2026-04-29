import { env } from "./lib/env";
import { apply_migrations } from "./lib/migrations";

void apply_migrations(env.DATABASE_URL);
