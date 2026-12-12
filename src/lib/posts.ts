/**
 * Blog post data helpers
 *
 * Shared loader for the machine-readable JSON feed under /api. The feed is
 * what the MCP server in /mcp reads, so AI assistants can list, search and
 * read the blog without scraping HTML.
 *
 * @fileoverview Loads published blog posts for the JSON API endpoints
 */

/** Frontmatter fields used by blog posts */
interface PostFrontmatter {
  title: string;
  description: string;
  date: string;
  published?: boolean; // Optional flag to hide drafts
}

/** Shape of a markdown module returned by import.meta.glob */
interface PostModule {
  frontmatter: PostFrontmatter;
  rawContent: () => string;
}

/** Summary of a blog post as exposed by /api/posts.json */
export interface PostSummary {
  slug: string;
  title: string;
  description: string;
  date: string;
  url: string;
}

/** Full blog post as exposed by /api/posts/<slug>.json */
export interface PostDetail extends PostSummary {
  markdown: string;
}

/**
 * Load every published post, newest first
 *
 * @param site - The configured site URL, used to build absolute post URLs
 * @returns Published posts including their raw markdown body
 */
export async function getPublishedPosts(
  site: URL | undefined
): Promise<PostDetail[]> {
  // Fallback to localhost for development, same as sitemap.xml.ts
  const siteUrl = site ?? new URL('http://localhost:4321');

  const modules = import.meta.glob<PostModule>('../pages/blog/posts/*.md');

  const posts = await Promise.all(
    Object.entries(modules).map(async ([path, resolver]) => {
      const post = await resolver();
      // Extract slug from file path, matching the /blog/<slug> routes
      const slug = path.replace('../pages/blog/posts/', '').replace('.md', '');

      return {
        slug,
        title: post.frontmatter.title,
        description: post.frontmatter.description,
        date: post.frontmatter.date,
        url: new URL(`/blog/${slug}/`, siteUrl).href,
        markdown: post.rawContent().trim(),
        published: post.frontmatter.published !== false,
      };
    })
  );

  return (
    posts
      // Posts with published: false are excluded, like everywhere else on the site
      .filter((post) => post.published)
      // Sort posts by date, newest first
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .map(({ published, ...post }) => post)
  );
}
