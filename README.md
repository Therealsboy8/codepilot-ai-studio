# CodePilot AI Studio

CodePilot AI Studio is a pure desktop AI IDE powered by Monaco Editor and integrated AI assistance.

## Features

- **Monaco Editor**: The same high-performance editor that powers VS Code.
- **AI Coding Assistant**: Integrated chat for code generation, refactoring, and explanation.
- **Full Project Access**: Open any folder on your machine and work directly with your files.
- **Offline First**: Use local models via Ollama for privacy and speed.
- **Integrated Terminal**: Run your code and manage your environment without leaving the app.

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build the application
npm run build

# Package for Windows
npm run dist
```

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS
- **Editor**: Monaco Editor
- **Desktop**: Electron, electron-vite
- **Layout**: react-resizable-panels, shadcn/ui
- **Icons**: Lucide React

## Download

Get the latest Windows installer from **[GitHub Releases](https://github.com/Therealsboy8/codepilot-ai-studio/releases)**.

Every push to `main` automatically builds and publishes a new release.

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