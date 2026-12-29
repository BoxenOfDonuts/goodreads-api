import { describe, it, expect } from "vitest";
import { extractWidgetString, parseWidgetHtml, toFullSizeCover } from "../src/goodreads/service";
import emptyResponse from "./fixtures/empty.txt?raw";
import singleResponse from "./fixtures/currently-reading-single.txt?raw";
import multipleResponse from "./fixtures/currently-reading-multiple.txt?raw";

import emptyHtml from "./fixtures/empty.html?raw";
import singleHtml from "./fixtures/currently-reading-single.html?raw";
import multipleHtml from "./fixtures/currently-reading-multiple.html?raw";

describe("extractWidgetString", () => {
  it("should extract an empty shelf widget", () => {
    const result = extractWidgetString(emptyResponse);
    expect(result).toBeTypeOf("string");
    expect(result).toContain("gr_custom_container_");
  });

  it("should extract widget string from single input", () => {
    const result = extractWidgetString(singleResponse);
    expect(result).toBeTypeOf("string");
    expect(result).toContain("gr_custom_container_");
  });

  it("should extract widget string from multiple input", () => {
    const result = extractWidgetString(multipleResponse);
    expect(result).toBeTypeOf("string");
    expect(result).toContain("gr_custom_container_");
  });
});

describe("parseWidgetHtml", () => {
  it("should parse an empty widget", () => {
    const result = parseWidgetHtml(emptyHtml);
    expect(result).toEqual([]);
  });

  it("should parse a single widget", () => {
    const result = parseWidgetHtml(singleHtml);
    expect(result).toEqual([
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
  });

  it("should parse multiple widgets", () => {
    const result = parseWidgetHtml(multipleHtml);
    expect(result).toEqual([
      {
        cover:
          "https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1760789256i/232497556.jpg",
        author: "Matt Dinniman",
        title: "This Inevitable Ruin",
        rating: 0,
        reviewUrl: "https://www.goodreads.com/review/show/999999999999999992",
        tags: ["currently-reading"],
      },
      {
        cover:
          "https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1772123140i/247031753.jpg",
        author: "Matt Dinniman",
        title: "A Parade of Horribles",
        rating: 0,
        reviewUrl: "https://www.goodreads.com/review/show/999999999999999993",
        tags: ["currently-reading"],
      },
    ]);
  });
});

describe("toFullSizeCover", () => {
  it("uses the Amazon image host and removes the Goodreads size suffix", () => {
    expect(
      toFullSizeCover(
        "https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1530819367l/40727118._SY75_.jpg",
      ),
    ).toBe(
      "https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1530819367i/40727118.jpg",
    );
  });
});
