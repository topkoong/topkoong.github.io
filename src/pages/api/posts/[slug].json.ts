/**
 * Single post endpoint: /api/posts/<slug>.json
 *
 * Static JSON for one published post, including its raw markdown body.
 * Used by the MCP server in /mcp to read a post.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { getPublishedPosts } from '../../../lib/posts';

// Generate one JSON file per published post
export const getStaticPaths = (async () => {
  const posts = await getPublishedPosts(
    import.meta.env.SITE ? new URL(import.meta.env.SITE) : undefined
  );

  return posts.map((post) => ({
    params: { slug: post.slug },
    props: { post },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  return new Response(JSON.stringify(props.post), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
