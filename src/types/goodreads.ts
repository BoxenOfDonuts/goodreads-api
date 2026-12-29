type GoodreadsLinkWithText = {
  "@_rel": string;
  "@_href": string;
  "#text": string;
};

type GoodreadsImage = {
  "@_alt"?: string;
  "@_border"?: number;
  "@_style"?: string;
  "@_src": string;
};

type GoodreadsBookPart = {
  "@_class": string;
  a?: {
    "@_title"?: string;
    "@_rel"?: string;
    "@_href"?: string;
    "#text"?: string;
    img?: GoodreadsImage;
  };
  span?: {
    "@_class": string;
    img: {
      "@_style": string;
      "@_alt"?: string;
      "@_src": string;
    }[];
  };
  "#text"?: string;
};

export type GoodreadsBook = {
  "@_class": string;
  div: GoodreadsBookPart[];
};

export type GoodreadsBookDetails = {
  cover: string;
  author: string;
  title: string;
  rating: number;
  reviewUrl: string | null;
  tags: string[];
};

export type GoodreadsWidgetParseResult = {
  div: {
    "@_class": string;
    h2: {
      "@_class": string;
      a: {
        "@_style": string;
        "@_rel": string;
        "@_href": string;
        "#text": string;
      };
    };
    div?: GoodreadsBook | GoodreadsBook[];
    br: {
      "@_style": string;
    };
    center: {
      a: {
        "@_rel": string;
        "@_href": string;
        img: GoodreadsImage;
      };
    };
    noscript: {
      a: GoodreadsLinkWithText[];
      "#text": string;
    };
  };
};
