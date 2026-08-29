import express from "express";
import cors from "cors";
import serverless from "serverless-http";
import routes from "../../server/routes.js";

// Netlify has no persistent server to run server/index.js on, so the same
// route logic is wrapped here as a serverless function instead. netlify.toml
// redirects /api/* to /.netlify/functions/api/:splat, and the basePath below
// strips that prefix back off so the shared router (mounted at "/") still
// matches paths like "/narrate" the same way it does locally under "/api".
const app = express();
app.use(cors());
app.use(express.json());
app.use("/", routes);

export const handler = serverless(app, { basePath: "/.netlify/functions/api" });
