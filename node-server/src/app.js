import express from "express";
import routes from "./routes/routes.js";
import { startRabbit } from "./config/rabbit.js";

const app = express();
const PORT = 3000;
const INSTANCE = process.env.INSTANCE_NAME

app.use(express.json());

app.use("/api", routes);

const init = async () => {
  try {
    await startRabbit();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT} - ${INSTANCE}`);
    });
  } catch (error) {
    console.error("Error initializing server:", error);
    process.exit(1);
  }
}

init();