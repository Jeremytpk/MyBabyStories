import "dotenv/config";
import express from "express";
import cors from "cors";
import { router as routes } from "./routes.js";

const PORT = process.env.PORT || 8787;

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", routes);

app.listen(PORT, () => {
  console.log(`MyBabyBooks API listening on http://localhost:${PORT}`);
});
