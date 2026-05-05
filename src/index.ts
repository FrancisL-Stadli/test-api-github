import { serve } from "bun";
import index from "./index.html";

// Load environment variables from .env file
const envFile = Bun.file(".env");
const envContent = await envFile.text();
console.log("Raw .env content:", envContent);

envContent.split("\n").forEach((line) => {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith("#")) {
    const [key, ...valueParts] = trimmed.split("=");
    if (key) {
      const value = valueParts.join("=").trim();
      process.env[key.trim()] = value;
      console.log(`Parsed: ${key.trim()} = ${value.substring(0, 20)}...`);
    }
  }
});

console.log("\nEnvironment variables loaded:");
console.log("- BUN_GITHUB_TOKEN:", process.env.BUN_GITHUB_TOKEN ? `✓ Set (${process.env.BUN_GITHUB_TOKEN.substring(0, 30)}...)` : "✗ Not set");
console.log("- BUN_GITHUB_OWNER:", process.env.BUN_GITHUB_OWNER);
console.log("- BUN_GITHUB_REPO:", process.env.BUN_GITHUB_REPO);

const server = serve({
  routes: {
    // Serve index.html for all unmatched routes.
    "/*": index,

    "/api/hello": {
      async GET(req) {
        return Response.json({
          message: "Hello, world!",
          method: "GET",
        });
      },
      async PUT(req) {
        return Response.json({
          message: "Hello, world!",
          method: "PUT",
        });
      },
    },

    "/api/hello/:name": async req => {
      const name = req.params.name;
      return Response.json({
        message: `Hello, ${name}!`,
      });
    },

    "/api/test-auth": {
      async GET(req) {
        const token = process.env.BUN_GITHUB_TOKEN;
        if (!token) {
          return Response.json({ error: "BUN_GITHUB_TOKEN not set" });
        }
        try {
          const res = await fetch('https://api.github.com/user', {
            headers: { 
              Authorization: `Bearer ${token}`,
              'Accept': 'application/vnd.github+json'
            }
          });
          const data = await res.json();
          if (!res.ok) {
            console.error('Auth test failed:', res.status, data);
            return Response.json({ 
              error: `Authentication failed: ${res.status}`,
              details: data,
              tokenPrefix: token.substring(0, 20) + '...'
            }, { status: res.status });
          }
          return Response.json({ 
            success: true, 
            user: data.login,
            message: "Token is valid!"
          });
        } catch (error) {
          return Response.json({ error: String(error) });
        }
      },
    },

    "/api/test-repo": {
      async GET(req) {
        const token = process.env.BUN_GITHUB_TOKEN;
        const owner = process.env.BUN_GITHUB_OWNER;
        const repo = process.env.BUN_GITHUB_REPO;
        if (!token || !owner || !repo) {
          return Response.json({ error: "Missing environment variables" });
        }
        try {
          const url = `https://api.github.com/repos/${owner}/${repo}`;
          console.log(`Testing repo access: ${url}`);
          const res = await fetch(url, {
            headers: { 
              Authorization: `Bearer ${token}`,
              'Accept': 'application/vnd.github+json'
            }
          });
          const data = await res.json();
          if (!res.ok) {
            console.error(`Repo test failed: ${res.status}`, data);
            return Response.json({ 
              error: `Repository not found or not accessible: ${res.status}`,
              details: data,
              attemptedUrl: url
            }, { status: res.status });
          }
          return Response.json({ 
            success: true, 
            repo: data.name,
            owner: data.owner.login,
            isPrivate: data.private,
            permissions: data.permissions,
            message: "Repository is accessible!"
          });
        } catch (error) {
          return Response.json({ error: String(error) });
        }
      },
    },

    "/api/issues": {
      async GET(req) {
        const token = process.env.BUN_GITHUB_TOKEN;
        const owner = process.env.BUN_GITHUB_OWNER;
        const repo = process.env.BUN_GITHUB_REPO;
        if (!token || !owner || !repo) {
          return Response.json({ error: "Missing environment variables: BUN_GITHUB_TOKEN, BUN_GITHUB_OWNER, BUN_GITHUB_REPO" });
        }
        try {
          const url = `https://api.github.com/repos/${owner}/${repo}/issues?state=all`;
          console.log(`Fetching issues from: ${url}`);
          const res = await fetch(url, {
            headers: { 
              Authorization: `Bearer ${token}`,
              'Accept': 'application/vnd.github+json'
            }
          });
          if (!res.ok) {
            const errorData = await res.json();
            console.error(`GitHub API error: ${res.status}`, errorData);
            return Response.json({ 
              error: `GitHub API error: ${res.status}`,
              details: errorData
            }, { status: res.status });
          }
          const data = await res.json();
          return Response.json(data);
        } catch (error) {
          console.error('Error fetching issues:', error);
          return Response.json({ error: String(error) });
        }
      },
      async POST(req) {
        const token = process.env.BUN_GITHUB_TOKEN;
        const owner = process.env.BUN_GITHUB_OWNER;
        const repo = process.env.BUN_GITHUB_REPO;
        if (!token || !owner || !repo) {
          return Response.json({ error: "Missing environment variables: BUN_GITHUB_TOKEN, BUN_GITHUB_OWNER, BUN_GITHUB_REPO" });
        }
        try {
          const body = await req.json();
          const { title, body: issueBody, labels } = body;
          const url = `https://api.github.com/repos/${owner}/${repo}/issues`;
          console.log(`Creating issue at: ${url}`);
          console.log(`Issue details:`, { title, labels });
          const res = await fetch(url, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
              'Accept': 'application/vnd.github+json'
            },
            body: JSON.stringify({ 
              title, 
              body: issueBody,
              labels: labels || []
            })
          });
          const errorData = await res.json();
          if (!res.ok) {
            console.error(`GitHub API error: ${res.status}`, errorData);
            return Response.json({ 
              error: `GitHub API error: ${res.status}`,
              message: errorData.message,
              details: errorData,
              attemptedUrl: url,
              owner: owner,
              repo: repo
            }, { status: res.status });
          }
          return Response.json(errorData);
        } catch (error) {
          console.error('Error creating issue:', error);
          return Response.json({ error: String(error) });
        }
      },
    },
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
