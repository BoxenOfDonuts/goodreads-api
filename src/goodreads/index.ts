import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import * as z from "zod";
import { sValidator } from "@hono/standard-validator";
import { getWidgetShelf } from "./service";

const shelves = new Hono();

const ShelfSchema = z.object({
  sort: z.literal(["date_added", "date_read"]).default("date_added"),
  limit: z.coerce
    .number("Must be a number")
    .min(1, "Limit must be at least 1")
    .max(100, "Limit must be at most 100")
    .default(5),
});

const unavailable = () => {
  return new HTTPException(503, {
    res: new Response("Service unavailable", {
      headers: { "Retry-After": "300" },
    }),
  });
};

shelves.get("/:shelf/:accountId", sValidator("query", ShelfSchema), async (c) => {
  const shelf = c.req.param("shelf");
  const accountId = Number(c.req.param("accountId"));
  // round to the start of the current hour so it will cache on good reads side
  // but only up to the hour
  // const widgetId = String(Math.floor(Date.now() / 1000 / 3600) * 3600);
  const widgetId = String(Math.floor(Date.now() / 1000));
  const { sort, limit } = c.req.valid("query");

  const { data, error } = await getWidgetShelf(accountId, widgetId, shelf, sort, limit);

  if (error) {
    throw unavailable();
  }

  return c.json(data);
});

export default shelves;
