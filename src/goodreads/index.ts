import { Hono } from "hono";
import { cache } from "hono/cache";
import { HTTPException } from "hono/http-exception";
import * as z from "zod";
import { sValidator } from "@hono/standard-validator";
import { getWidgetShelf } from "./service";

const shelves = new Hono<{ Bindings: Env }>();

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

shelves.get(
  "/:shelf/:accountId",
  sValidator("query", ShelfSchema),
  cache({
    cacheName: "goodreads-shelves-v1",
    cacheControl: "public, max-age=300",
    wait: true,
    keyGenerator: (c) => {
      const { sort, limit } = ShelfSchema.parse(c.req.query());
      const cacheUrl = new URL(c.req.url);
      cacheUrl.search = "";
      cacheUrl.searchParams.set("sort", sort);
      cacheUrl.searchParams.set("limit", String(limit));
      return cacheUrl.href;
    },
  }),
  async (c) => {
    const shelf = c.req.param("shelf");
    const accountId = Number(c.req.param("accountId"));
    const widgetId = String(Math.floor(Date.now() / 1000));
    const { sort, limit } = c.req.valid("query");

    const { data, error } = await getWidgetShelf(accountId, widgetId, shelf, sort, limit);

    if (error) {
      throw unavailable();
    }

    return c.json(data);
  },
);

export default shelves;
