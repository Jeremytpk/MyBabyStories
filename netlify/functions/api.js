import express from "express";
import cors from "cors";
import serverless from "serverless-http";
import { router as routes } from "../../server/routes.js";

// Netlify has no persistent server to run server/index.js on, so the same
// route logic is wrapped here as a serverless function instead. netlify.toml
// redirects /api/* to this function, but the event path the function
// actually receives is the *original* request path (e.g. "/api/narrate"),
// not the redirect target — so basePath strips "/api" back off, leaving
// the shared router (mounted at "/") matching "/narrate" etc. exactly like
// it does locally under the "/api" mount in server/index.js.
const app = express();
app.use(cors());
app.use(express.json());
app.use("/", routes);

export const handler = serverless(app, { basePath: "/api" });
