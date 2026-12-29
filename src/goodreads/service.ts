import { parseJSON5 } from "confbox";
import XMLParser, { type X2jOptions } from "@nodable/flexible-xml-parser";
import * as z from "zod";
import { ok, err } from "../utils/utils";
import { fetchWidgetShelf, type SortChoice } from "./fetch";

import type {
  GoodreadsWidgetParseResult,
  GoodreadsBook,
  GoodreadsBookDetails,
} from "../types/goodreads";

export const extractWidgetString = (data: string): string | null => {
  const widgetCodePrefix = "var widget_code = ";
  const lines = data.split("\n");

  const htmlLine = lines
    .find((line) => line.trim().startsWith(widgetCodePrefix))
    ?.split(widgetCodePrefix)[1]
    ?.trim();

  if (!htmlLine) {
    console.error("Failed to find widget code in response");
    return null;
  }

  const parsed = parseJSON5(htmlLine);
  if (!parsed || typeof parsed !== "string") {
    console.error("Failed to parse widget code from response");
    return null;
  }

  return parsed;
};

const ratingByStarImage = new Map([
  ["https://s.gr-assets.com/images/layout/gr_flat_red_star_active.png", 1],
  ["https://s.gr-assets.com/images/layout/gr_flat_red_star_25pct.png", 0.25],
  ["https://s.gr-assets.com/images/layout/gr_flat_red_star_50pct.png", 0.5],
  ["https://s.gr-assets.com/images/layout/gr_flat_red_star_75pct.png", 0.75],
  ["https://s.gr-assets.com/images/layout/gr_flat_red_star_inactive.png", 0],
]);

const getBookPart = (book: GoodreadsBook, name: string) => {
  return book.div.find((item) => item["@_class"].includes(`_${name}_`));
};

const BookSchema = z.object({
  title: z.string().nonempty(),
  author: z.string().nonempty(),
  cover: z.string().nonempty(),
  rating: z.number().min(0).max(5).default(0),
  reviewUrl: z.url().nullable(),
  tags: z.array(z.string().nonempty()),
});

export const toFullSizeCover = (cover: string): string => {
  const url = new URL(cover);

  if (url.hostname === "i.gr-assets.com") {
    url.hostname = "m.media-amazon.com";
  }

  url.pathname = url.pathname.replace(/(\/books\/\d+)l\//, "$1i/").replace(/\._S[XY]\d+_/, "");

  return url.href;
};

export const parseWidgetHtml = (htmlString: string): GoodreadsBookDetails[] => {
  const options: X2jOptions = { skip: { attributes: false } };
  const parser = new XMLParser(options);
  const result = parser.parse(htmlString) as GoodreadsWidgetParseResult;
  const parsedBooks = result.div.div || [];
  const booksXml = Array.isArray(parsedBooks) ? parsedBooks : [parsedBooks];

  const books = booksXml.map((book) => {
    const cover = getBookPart(book, "book_container")?.a?.img?.["@_src"];
    const fullSizeCover = cover ? toFullSizeCover(cover) : cover;
    const author = getBookPart(book, "author")?.a?.["#text"]?.trim();
    const titleAnchor = getBookPart(book, "title")?.a;
    const title = titleAnchor?.["#text"]?.trim();
    const stars = getBookPart(book, "rating")?.span?.img ?? [];

    const rating = stars.reduce((total, star) => {
      const score = ratingByStarImage.get(star["@_src"]) ?? 0;
      return total + score;
    }, 0);

    const reviewUrl = titleAnchor?.["@_href"]?.split("?")[0] ?? null;
    const tags =
      getBookPart(book, "tags")
        ?.["#text"]?.replace(/^tagged:\s*/i, "")
        .trim()
        ?.split(",")
        ?.map((tag) => tag.trim())
        ?.filter(Boolean) ?? [];

    const { data, error } = BookSchema.safeParse({
      title,
      author,
      cover: fullSizeCover,
      rating,
      reviewUrl,
      tags,
    });

    if (error) {
      console.error(`Failed to validate book data: ${error.message}`);
      return null;
    }

    return data;
  });

  return books.filter((book) => book !== null);
};

export const getWidgetShelf = async (
  userId: number,
  timestamp: string,
  shelf: string,
  sort: SortChoice,
  page: number,
) => {
  const { data, error } = await fetchWidgetShelf(userId, timestamp, shelf, sort, page);

  if (error) {
    console.error(`Error fetching widget shelf: ${error.message}`);
    return err(`Error fetching widget shelf: ${error.message}`);
  }

  const widgetString = extractWidgetString(data);
  if (!widgetString) {
    console.error("Failed to extract widget string from response");
    return err("Failed to extract widget string from response");
  }

  return ok(parseWidgetHtml(widgetString));
};
