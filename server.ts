import express from "express";
import process from "node:process";
import cors from "cors";
import helmet from "helmet";

import sequelize from "./db/dbInstance.js";
import { env } from "./config/env.js";
import { registerSwagger } from "./docs/register-swagger.js";
import "./models/users/userModel.js";
import routes from "./routes/index.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

registerSwagger(app);

app.use((req, _res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

app.use(routes);

const startServer = async (): Promise<void> => {
  try {
    await sequelize.authenticate();

    console.log("Database connected successfully");

    // Convenient local bootstrap. Use migrations for production deployments.
    if (env.NODE_ENV === "development") {
      await sequelize.sync({ alter: true });
    }

    const server = app.listen(env.PORT, "localhost", () => {
      console.log(`Server listening on http://localhost:${env.PORT}`);
    });

    server.on("error", (error) => {
      console.error(`Unable to listen on localhost:${env.PORT}:`, error);
      process.exitCode = 1;
    });
  } catch (error) {
    console.error("Unable to start the server:", error);
    process.exit(1);
  }
};

void startServer();
