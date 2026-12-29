import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import app from "../src/index";
import { network } from "./network";
import emptyResponse from "./fixtures/empty.txt?raw";
import singleResponse from "./fixtures/currently-reading-single.txt?raw";

const widgetEndpoint =
  "https://www.goodreads.com/review/custom_widget/:widget.goodreads-readme-action";
const accountId = "827394615";
const failingAccountId = "827394616";

describe("Goodreads shelf endpoint", () => {
  it("returns parsed books and uses the shelf query defaults", async () => {
    let requestedUrl: URL | undefined;
    let requestCount = 0;
    network.use(
      http.get(widgetEndpoint, ({ request }) => {
        requestCount += 1;
        requestedUrl = new URL(request.url);
        return HttpResponse.text(singleResponse);
      }),
    );

    const response = await app.request(`/goodreads/currently-reading/${accountId}`);

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("public, max-age=300");
    expect(await response.json()).toEqual([
      {
        cover:
          "https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1361038385i/561456.jpg",
        author: "Matt Dinniman",
        title: "This Inevitable Ruin",
        rating: 0,
        reviewUrl: "https://www.goodreads.com/review/show/999999999999999991",
        tags: ["currently-reading"],
      },
    ]);

    expect(requestedUrl?.pathname).toBe(
      `/review/custom_widget/${accountId}.goodreads-readme-action`,
    );
    expect(requestedUrl?.searchParams.get("shelf")).toBe("currently-reading");
    expect(requestedUrl?.searchParams.get("sort")).toBe("date_added");
    expect(requestedUrl?.searchParams.get("num_books")).toBe("5");
    expect(requestedUrl?.searchParams.get("widget_id")).toMatch(/^\d+$/);

    const equivalentResponse = await app.request(
      `/goodreads/currently-reading/${accountId}?limit=05&sort=date_added`,
    );
    expect(equivalentResponse.status).toBe(200);
    expect(requestCount).toBe(1);

    await app.request(`/goodreads/currently-reading/${accountId}?limit=6`);
    expect(requestCount).toBe(2);
  });

  it("returns an empty array for an empty shelf", async () => {
    network.use(http.get(widgetEndpoint, () => HttpResponse.text(emptyResponse)));

    const response = await app.request(`/goodreads/currently-readingz/${accountId}`);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });

  it("returns service unavailable when Goodreads responds with an error", async () => {
    network.use(
      http.get(widgetEndpoint, () => new HttpResponse("Upstream failure", { status: 502 })),
    );

    const response = await app.request(`/goodreads/currently-reading/${failingAccountId}`);

    expect(response.status).toBe(503);
    expect(response.headers.get("Retry-After")).toBe("300");
    expect(await response.text()).toBe("Service unavailable");
  });
});
