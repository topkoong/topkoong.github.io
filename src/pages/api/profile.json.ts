/**
 * Profile endpoint: /api/profile.json
 *
 * Static JSON with the same "about" information shown on the homepage and
 * in the footer. Used by the MCP server in /mcp to answer "who is this?".
 */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const siteUrl = (site ?? new URL('http://localhost:4321')).href;

  const profile = {
    name: 'Theerut (Top)',
    nickname: 'Toppy',
    headline:
      'Software Engineer. Building the Full Stack, Mastering Automation, and Scaling Knowledge.',
    about:
      'Just a laid-back software engineer who loves automating boring stuff, diving into data, and poking around APIs to make cool things happen.',
    site: siteUrl,
    blog: new URL('/blog/', siteUrl).href,
    links: {
      email: 'theeruttop@gmail.com',
      github: 'https://github.com/topkoong',
      x: 'https://x.com/toptheerut',
    },
  };

  return new Response(JSON.stringify(profile), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
