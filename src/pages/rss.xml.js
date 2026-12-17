import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE_TITLE } from "../config";

export async function GET(context) {
  // Same rule as the Thoughts list: only published posts.
  const posts = await getCollection(
    "blog",
    ({ id, data }) => data.draft !== true && id !== "meeting-room-microphone"
  );
  const sorted = posts.sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf()
  );

  return rss({
    title: SITE_TITLE,
    description: "Writing on AI, focus, and building a meaningful career.",
    site: context.site,
    items: sorted.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description,
      link: `/thoughts/${post.id}/`,
    })),
  });
}
