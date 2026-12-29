import { ok, err, type Result } from "../utils/utils";

export type SortChoice = "date_added" | "date_read";

type FetchWidgetShelfResult = Promise<Result<string, Error>>;

export const fetchWidgetShelf = async (
  accountId: number,
  widgetId: string,
  shelf: string,
  sort: SortChoice,
  limit: number,
): FetchWidgetShelfResult => {
  const url = new URL(
    `https://www.goodreads.com/review/custom_widget/${accountId}.goodreads-readme-action?cover_position=left&cover_size=small&show_author=1&show_cover=1&show_rating=1&show_review=1&show_tags=1&show_title=1&widget_bg_color=FFFFFF&widget_bg_transparent=&widget_border_width=1&widget_text_color=000000&widget_title_size=medium&widget_width=medium`,
  );
  url.searchParams.set("widget_id", widgetId);
  url.searchParams.set("shelf", shelf);
  url.searchParams.set("sort", sort);
  url.searchParams.set("num_books", String(limit));

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(5000),
      headers: {
        "Accept-Encoding": "gzip, deflate, br",
        Accept: "text/html",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0",
      },
    });

    if (!response.ok) {
      return err(new Error(`Goodreads responded with HTTP ${response.status}`));
    }

    return ok(await response.text());
  } catch (cause) {
    return err(
      cause instanceof Error ? cause : new Error("Failed to fetch Goodreads shelf", { cause }),
    );
  }
};
