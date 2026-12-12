/**
 * Blog index endpoint: /api/posts.json
 *
 * Static JSON list of every published post (newest first), without the
 * post bodies. Used by the MCP server in /mcp to list and search posts.
 */
import type { APIRoute } from 'astro';
import { getPublishedPosts } from '../../lib/posts';

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPublishedPosts(site);

  // Strip the markdown body to keep the index small
  const summaries = posts.map(({ markdown, ...summary }) => summary);

  return new Response(JSON.stringify({ posts: summaries }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
