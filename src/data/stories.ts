export interface ShortStory {
  slug: string;
  number: string;
  title: string;
  readTime: string;
  hasAudio: boolean;
  excerpt: string;
}

export const RECENT_STORIES: ShortStory[] = [
  {
    slug: "the-quiet-harbor",
    number: "01",
    title: "The Quiet Harbor",
    readTime: "8 min read",
    hasAudio: true,
    excerpt:
      "At the edge of the eastern tide, an unnamed cartographer waits for a ship that stopped sailing twenty winters ago.",
  },
  {
    slug: "salt-and-copper",
    number: "02",
    title: "Salt & Copper",
    readTime: "12 min read",
    hasAudio: true,
    excerpt:
      "Two couriers cross the glass flats carrying a sealed compass whose needle points toward memory rather than north.",
  },
  {
    slug: "letters-before-dusk",
    number: "03",
    title: "Letters Before Dusk",
    readTime: "6 min read",
    hasAudio: false,
    excerpt:
      "Fragments left behind in a coastal watchtower, chronicling the last season before the horizon shifted.",
  },
];
