# CodePilot AI Studio

A fully functional, locally installable AI coding assistant — Windsurf alternative.

## Download

Get the latest Windows installer from **[GitHub Releases](https://github.com/Therealsboy8/codepilot-ai-studio/releases)**.

Every push to `main` automatically builds and publishes a new release.

## Features

- Real file system access — open, edit, and manage actual project files
- Offline AI via Ollama — no cloud required, your code stays local
- VS Code-style interface with Monaco Editor
- Integrated terminal with full shell access
- Deterministic behavior — no hallucinated files or phantom edits
- Permission-based — explicit user approval before any file writes

## Tech Stack

Electron · React · TypeScript · Monaco Editor · Ollama · Node.js

## Architecture

```
Electron Main Process (Node.js)
  ├── File System Operations (read, write, watch, search)
  ├── IPC Handler (secure bridge)
  └── Permission System

Renderer Process (React)
  ├── File Tree
  ├── Monaco Editor
  ├── Terminal
  └── AI Chat Panel

AI Provider
  ├── Ollama (local, offline)
  └── OpenAI / Anthropic (optional, cloud)
```

## Building from Source

```bash
git clone https://github.com/Therealsboy8/codepilot-ai-studio.git
cd codepilot-ai-studio
npm install
npm run build
npm run dist
```

The installer is output to `release/`.

## CI/CD

This project uses GitHub Actions to automatically build and release the Windows installer on every push to `main`. See `.github/workflows/release.yml`.

## License

MIT
