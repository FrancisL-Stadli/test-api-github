# GitHub Issue Manager

A simple Bun + React app to create and list GitHub issues.

## Setup

1. Install dependencies:
   ```bash
   bun install
   ```

2. Configure GitHub API:
   - Create a GitHub Personal Access Token:
     - Go to [GitHub Settings > Developer settings > Personal access tokens > Tokens (classic)](https://github.com/settings/tokens)
     - Click "Generate new token (classic)"
     - Give it a name, select the `repo` scope (full control of private repositories)
     - Copy the token (keep it safe, you'll need it)
   - Edit the `.env` file in the project root and replace the placeholders:
     ```
     BUN_GITHUB_TOKEN=ghp_your_actual_token_here
     BUN_GITHUB_OWNER=your_github_username_or_org
     BUN_GITHUB_REPO=your_repository_name
     ```
     - The app automatically loads these environment variables from the `.env` file using Bun's built-in support.

3. Start the development server:
   ```bash
   bun dev
   ```

4. Open your browser to the URL shown in the terminal (usually http://localhost:3000).

## Features

- Create new GitHub issues with title and body
- List all issues (open and closed) from the configured repository

This project was created using `bun init` in bun v1.3.13. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
