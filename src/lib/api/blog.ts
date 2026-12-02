import "server-only";

/**
 * Blog / guides (PROJECT_BRIEF §5.1, editable in the CMS). MOCK: no articles are invented.
 * One clearly marked placeholder article exists so the article template can be reviewed.
 */
export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  body: string[];
  publishedAt: string;
  readingMinutes: number;
  imageId: string;
};

// Draft article until the CMS is connected (docs/TO_CONFIRM.md). Content is general packing advice.
const PLACEHOLDER: Post = {
  slug: "how-to-pack-a-parcel",
  title: "How to Pack a Parcel for Shipping Across Europe",
  excerpt:
    "A sturdy box, enough padding and a clear label: five simple steps that keep your parcel safe on its way to another country.",
  body: [
    "Start with a sturdy box that is slightly bigger than what you're sending. Reused boxes are fine as long as they're rigid and undamaged; remove or cover old labels and barcodes so nothing gets scanned twice.",
    "Wrap each item separately and fill every gap with padding such as bubble wrap, crumpled paper or air cushions. When you gently shake the closed box, nothing should move.",
    "Put heavy items at the bottom and fragile ones in the middle, away from the sides. Seal all seams with strong packing tape in an H pattern, across the top and the bottom.",
    "Weigh and measure the packed parcel before you book, so the price you see is the price you pay. Round up to the next weight category if you're between two.",
    "Attach the shipping label to the largest flat side, and put a second copy of the recipient's address inside the box. If the outer label is ever damaged, the parcel can still find its way.",
  ],
  publishedAt: "2026-11-28T00:00:00Z",
  readingMinutes: 3,
  imageId: "IMG-010",
};

export async function getPosts(): Promise<Post[]> {
  return [PLACEHOLDER];
}

export async function getPost(slug: string): Promise<Post | null> {
  return slug === PLACEHOLDER.slug ? PLACEHOLDER : null;
}
