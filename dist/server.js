import express from "express";
import process from "node:process";
import cors from "cors";
import helmet from "helmet";
import sequelize from "./config/database.js";
import { env } from "./config/env.js";
import companyRouter from "./routes/company.routes.js";
import { registerSwagger } from "./docs/register-swagger.js";
import "./model/users/user.model.js";
const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
registerSwagger(app);
app.use((req, _res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});
app.get("/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        message: "ServiceHub API is running",
    });
});
app.use("/api/companies", companyRouter);
const startServer = async () => {
    try {
        await sequelize.authenticate();
        console.log("Database connected successfully");
        // Convenient local bootstrap. Use migrations for production deployments.
        if (env.NODE_ENV === "development") {
            await sequelize.sync();
        }
        const server = app.listen(env.PORT, "localhost", () => {
            console.log(`Server listening on http://localhost:${env.PORT}`);
        });
        server.on("error", (error) => {
            console.error(`Unable to listen on localhost:${env.PORT}:`, error);
            process.exitCode = 1;
        });
    }
    catch (error) {
        console.error("Unable to start the server:", error);
        process.exit(1);
    }
};
void startServer();
//# sourceMappingURL=server.js.map