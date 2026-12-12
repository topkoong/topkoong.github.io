# topkoong-site-mcp

An [MCP](https://modelcontextprotocol.io) server for [topkoong.github.io](https://topkoong.github.io).
It lets AI assistants such as Claude, Cursor or VS Code list, search and read the blog.

GitHub Pages only serves static files, so it cannot host a live MCP endpoint.
Instead, the site publishes a static JSON feed and this small server runs on
your own machine (over stdio) and reads that feed:

| Feed                     | Content                              |
| ------------------------ | ------------------------------------ |
| `/api/posts.json`        | Index of published posts             |
| `/api/posts/<slug>.json` | One post, including its markdown body |
| `/api/profile.json`      | About and contact information        |

## Tools

| Tool           | What it does                                           |
| -------------- | ------------------------------------------------------ |
| `list_posts`   | List published posts, newest first                     |
| `search_posts` | Search titles, descriptions and full text (Thai/English) |
| `get_post`     | Read one post as markdown                              |
| `get_profile`  | Who runs the site and how to reach them                |

All tools are read-only.

## Setup

Requires Node.js 20 or newer.

```bash
cd mcp
pnpm install
```

Then register the server with your MCP client, using the absolute path to `server.mjs`:

```json
{
  "mcpServers": {
    "topkoong-site": {
      "command": "node",
      "args": ["/absolute/path/to/topkoong.github.io/mcp/server.mjs"]
    }
  }
}
```

For Claude Code:

```bash
claude mcp add topkoong-site -- node /absolute/path/to/topkoong.github.io/mcp/server.mjs
```

## Configuration

| Variable   | Default                      | Purpose                    |
| ---------- | ---------------------------- | -------------------------- |
| `SITE_URL` | `https://topkoong.github.io` | Base URL of the JSON feed  |

To test against a local build, run `pnpm build && pnpm preview` in the repository
root and start the server with `SITE_URL=http://localhost:4321`.
