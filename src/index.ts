import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import shelves from "./goodreads";

const app = new Hono<{ Bindings: Env }>();

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

app.route("/goodreads", shelves);

app.notFound((c) => {
  return c.json({ error: "Route not found" }, 404);
});

app.onError((err, c) => {
  if (err instanceof HTTPException) {
    return err.getResponse();
  }
  console.error("Unhandled API Error:", err);
  return c.json({ error: "Internal Server Error" }, 500);
});

export default app;
