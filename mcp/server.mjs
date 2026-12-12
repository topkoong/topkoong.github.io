#!/usr/bin/env node
/**
 * MCP server for topkoong.github.io
 *
 * Exposes the blog to AI assistants (Claude, Cursor, VS Code, ...) over the
 * Model Context Protocol. GitHub Pages only serves static files, so this
 * server runs locally over stdio and reads the site's static JSON feed:
 *
 *   /api/posts.json          - index of published posts
 *   /api/posts/<slug>.json   - one post with its markdown body
 *   /api/profile.json        - about / contact information
 *
 * Tools:
 *   - list_posts    List published posts, newest first
 *   - search_posts  Search post titles, descriptions and bodies
 *   - get_post      Read one post as markdown
 *   - get_profile   Who runs the site and how to reach them
 *
 * Environment:
 *   SITE_URL  Base URL of the site (default: https://topkoong.github.io).
 *             Point it at http://localhost:4321 to test against `pnpm preview`.
 */

import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';

const SITE_URL = (process.env.SITE_URL || 'https://topkoong.github.io').replace(/\/+$/, '');

/** How long fetched JSON is reused before asking the site again */
const CACHE_TTL_MS = 5 * 60 * 1000;

/** In-memory cache: path -> { expires, data } */
const cache = new Map();

/**
 * Fetch a JSON document from the site's static feed, with a small cache
 * @param {string} path - Path below the site root, e.g. /api/posts.json
 */
async function fetchJson(path) {
  const cached = cache.get(path);
  if (cached && cached.expires > Date.now()) return cached.data;

  const response = await fetch(`${SITE_URL}${path}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error(`${SITE_URL}${path} responded with HTTP ${response.status}`);
  }

  const data = await response.json();
  cache.set(path, { expires: Date.now() + CACHE_TTL_MS, data });
  return data;
}

/** Index of published posts (no bodies), newest first */
async function getPostIndex() {
  const { posts } = await fetchJson('/api/posts.json');
  return posts;
}

/** One post including its markdown body */
async function getPost(slug) {
  return fetchJson(`/api/posts/${encodeURIComponent(slug)}.json`);
}

/** Wrap a value as an MCP tool result */
function result(value) {
  return {
    content: [{ type: 'text', text: JSON.stringify(value, null, 2) }],
    structuredContent: value,
  };
}

/** Wrap an error message as an MCP tool error the model can read */
function failure(message) {
  return { content: [{ type: 'text', text: message }], isError: true };
}

/** Short excerpt of `text` around the first match of `needle` */
function excerpt(text, needle) {
  const index = text.toLowerCase().indexOf(needle);
  if (index === -1) return undefined;
  const start = Math.max(0, index - 80);
  const end = Math.min(text.length, index + needle.length + 120);
  return (
    (start > 0 ? '…' : '') +
    text.slice(start, end).replace(/\s+/g, ' ').trim() +
    (end < text.length ? '…' : '')
  );
}

const postSummarySchema = z.object({
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  date: z.string(),
  url: z.string(),
});

/** Build a server instance with every tool registered */
function createServer() {
  const server = new McpServer(
    { name: 'topkoong-site', version: '0.1.0' },
    { capabilities: { tools: {} } }
  );

  server.registerTool(
    'list_posts',
    {
      title: 'List blog posts',
      description:
        "List the published posts on Toppy's blog (topkoong.github.io), newest first. Returns slug, title, description, date and URL for each post.",
      inputSchema: z.object({
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .optional()
          .describe('Maximum number of posts to return (default: all)'),
      }),
      outputSchema: z.object({ posts: z.array(postSummarySchema) }),
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ limit }) => {
      try {
        const posts = await getPostIndex();
        return result({ posts: limit ? posts.slice(0, limit) : posts });
      } catch (error) {
        return failure(`Could not load the post list: ${error.message}`);
      }
    }
  );

  server.registerTool(
    'search_posts',
    {
      title: 'Search blog posts',
      description:
        "Search Toppy's blog for a word or phrase (case-insensitive). Matches post titles, descriptions and full text. Posts are written in Thai and English, so search in either language.",
      inputSchema: z.object({
        query: z.string().min(1).describe('Word or phrase to look for'),
      }),
      outputSchema: z.object({
        matches: z.array(
          postSummarySchema.extend({
            matchedIn: z.array(z.enum(['title', 'description', 'body'])),
            excerpt: z.string().optional(),
          })
        ),
      }),
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ query }) => {
      try {
        const needle = query.trim().toLowerCase();
        const index = await getPostIndex();
        // The blog is small, so load every post and search the bodies too
        const posts = await Promise.all(index.map((post) => getPost(post.slug)));

        const matches = [];
        for (const { markdown, ...summary } of posts) {
          const matchedIn = [];
          if (summary.title.toLowerCase().includes(needle)) matchedIn.push('title');
          if (summary.description.toLowerCase().includes(needle)) matchedIn.push('description');
          const bodyExcerpt = excerpt(markdown, needle);
          if (bodyExcerpt) matchedIn.push('body');
          if (matchedIn.length > 0) {
            matches.push({ ...summary, matchedIn, ...(bodyExcerpt && { excerpt: bodyExcerpt }) });
          }
        }

        // Title and description hits first, then keep newest-first order
        matches.sort(
          (a, b) => Number(b.matchedIn[0] !== 'body') - Number(a.matchedIn[0] !== 'body')
        );
        return result({ matches });
      } catch (error) {
        return failure(`Search failed: ${error.message}`);
      }
    }
  );

  server.registerTool(
    'get_post',
    {
      title: 'Read a blog post',
      description:
        "Read one post from Toppy's blog as markdown. Use list_posts or search_posts first to find the slug.",
      inputSchema: z.object({
        slug: z
          .string()
          .regex(/^[a-z0-9-]+$/, 'A slug only contains lowercase letters, digits and dashes')
          .describe('Post slug, e.g. "vault-security-guide"'),
      }),
      outputSchema: postSummarySchema.extend({ markdown: z.string() }),
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ slug }) => {
      try {
        const known = (await getPostIndex()).some((post) => post.slug === slug);
        if (!known) {
          return failure(`No published post has the slug "${slug}". Call list_posts to see the available slugs.`);
        }
        return result(await getPost(slug));
      } catch (error) {
        return failure(`Could not load the post "${slug}": ${error.message}`);
      }
    }
  );

  server.registerTool(
    'get_profile',
    {
      title: 'About the author',
      description:
        'Get information about the author of topkoong.github.io: name, headline, short bio and contact links.',
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async () => {
      try {
        return result(await fetchJson('/api/profile.json'));
      } catch (error) {
        return failure(`Could not load the profile: ${error.message}`);
      }
    }
  );

  return server;
}

// stdout carries the protocol, so log to stderr only
serveStdio(createServer, {
  onerror: (error) => console.error('[topkoong-site-mcp]', error),
});
console.error(`[topkoong-site-mcp] serving ${SITE_URL} over stdio`);
