# Installation Guide

Complete guide for installing and running CodePilot AI Studio on your machine.

## Quick Start (5 minutes)

```bash
# 1. Install dependencies
npm install

# 2. Run the app
npm run dev

# 3. (Optional) Install Ollama for local AI
# Visit: https://ollama.ai
# Then: ollama pull codellama
```

That's it! The app will open and you can start coding.

## Detailed Installation

### Step 1: Prerequisites

1. **Node.js 18 or later**
   - Download from: https://nodejs.org/
   - Verify: `node --version`
   
2. **Package manager** (choose one)
   - npm (comes with Node.js)
   - yarn: `npm install -g yarn`
   - bun: https://bun.sh/

### Step 2: Download the Code

**Option A: From GitHub**
```bash
git clone https://github.com/yourusername/codepilot-ai-studio.git
cd codepilot-ai-studio
```

**Option B: From ZIP**
1. Download the ZIP file
2. Extract to a folder
3. Open terminal in that folder

### Step 3: Install Dependencies

```bash
npm install
```

This installs:
- Electron (desktop framework)
- React & TypeScript (UI)
- Monaco Editor (code editor)
- Other required packages

**Time**: ~2-3 minutes

### Step 4: Run Development Version

```bash
npm run dev
```

The app will open in a new window. You can now:
1. Click "Open Folder" to select a project
2. Browse and edit files
3. Use the AI assistant (requires AI setup - see below)

### Step 5: Build Installable App (Optional)

To create a standalone application:

**Windows (.exe installer)**
```bash
npm run dist:win
```
Output: `release/CodePilot AI Studio Setup 1.0.0.exe`

**macOS (.dmg installer)**
```bash
npm run dist:mac
```
Output: `release/CodePilot AI Studio-1.0.0.dmg`

**Linux (AppImage / .deb)**
```bash
npm run dist:linux
```
Output: `release/CodePilot AI Studio-1.0.0.AppImage`

**Time**: 5-10 minutes per platform

### Step 6: Install the App

1. Go to the `release` folder
2. Run the installer for your platform
3. Follow installation prompts
4. Launch "CodePilot AI Studio"

## AI Setup

The app needs an AI provider to answer questions. Choose one:

### Option 1: Local AI (Free, Private, Offline)

**Install Ollama**

1. **Download Ollama**
   - Visit: https://ollama.ai
   - Download for your OS
   - Install and launch

2. **Pull a code model**
   ```bash
   # Best for code (7B parameters, ~4GB)
   ollama pull codellama
   
   # Or for better quality (13B, ~7GB)
   ollama pull codellama:13b
   
   # Or DeepSeek Coder
   ollama pull deepseek-coder
   ```

3. **Configure in CodePilot**
   - Open Settings (gear icon)
   - AI Provider: "Ollama (Local)"
   - Model: "codellama"
   - Base URL: "http://localhost:11434" (default)
   - Save

**Verify it works**:
```bash
ollama list  # Should show codellama
curl http://localhost:11434  # Should respond
```

### Option 2: OpenAI (Paid, Cloud)

1. **Get API Key**
   - Go to: https://platform.openai.com/api-keys
   - Create new key
   - Copy the key (starts with `sk-`)

2. **Configure in CodePilot**
   - Open Settings
   - AI Provider: "OpenAI"
   - Model: "gpt-4" (or "gpt-3.5-turbo")
   - API Key: paste your key
   - Save

### Option 3: Anthropic Claude (Paid, Cloud)

1. **Get API Key**
   - Go to: https://console.anthropic.com/
   - Create new key
   
2. **Configure in CodePilot**
   - Open Settings
   - AI Provider: "Anthropic"
   - Model: "claude-3-sonnet-20240229"
   - API Key: paste your key
   - Save

## First Run Checklist

After installation, verify everything works:

- [ ] App opens without errors
- [ ] Can click "Open Folder" and select a directory
- [ ] File tree shows files and folders
- [ ] Can click a file and see its contents in editor
- [ ] Can edit text in the editor
- [ ] Can save with Ctrl+S
- [ ] Terminal shows prompt
- [ ] Can type `ls` (Mac/Linux) or `dir` (Windows) in terminal
- [ ] Chat panel loads
- [ ] Can type a message to AI (if configured)

## Troubleshooting

### "npm: command not found"
**Problem**: Node.js not installed
**Solution**: Download from https://nodejs.org/ and install

### "Cannot find module 'electron'"
**Problem**: Dependencies not installed
**Solution**: Run `npm install`

### "Ollama connection failed"
**Problem**: Ollama not running
**Solution**: 
1. Start Ollama app
2. Run `ollama serve` in terminal
3. Verify with `ollama list`

### "App won't start after building"
**Problem**: Build incomplete or corrupted
**Solution**:
```bash
# Clean and rebuild
rm -rf dist release node_modules
npm install
npm run build
npm run dist
```

### "Permission denied" on Linux
**Problem**: AppImage not executable
**Solution**:
```bash
chmod +x "CodePilot AI Studio-1.0.0.AppImage"
./"CodePilot AI Studio-1.0.0.AppImage"
```

### "Monaco Editor blank screen"
**Problem**: Build path issues
**Solution**: Run `npm run dev` (dev mode works differently than production)

## System Requirements

**Minimum**:
- CPU: Dual-core 2.0 GHz
- RAM: 4 GB
- Disk: 500 MB (app + dependencies)
- OS: Windows 10+, macOS 10.13+, Linux (any modern distro)

**Recommended for Local AI**:
- CPU: Quad-core 2.5 GHz+
- RAM: 8 GB+ (16 GB for larger models)
- GPU: Optional (speeds up Ollama)
- Disk: 10 GB (for AI models)

## Uninstallation

**Windows**:
- Settings → Apps → CodePilot AI Studio → Uninstall

**macOS**:
- Drag "CodePilot AI Studio.app" to Trash
- Empty Trash

**Linux**:
```bash
# If installed via .deb
sudo apt remove codepilot-ai-studio

# If using AppImage
rm "CodePilot AI Studio-1.0.0.AppImage"
```

## Next Steps

After installation:
1. Read the [README.md](README.md) for features
2. Open a test project to explore
3. Try asking AI questions about your code
4. Check keyboard shortcuts (Ctrl+S to save, etc.)

## Getting Help

- Check [README.md](README.md) for usage guide
- Review [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common issues
- Open GitHub issue for bugs
- Review the code (it's well-documented!)

---

**Installation time**: 5-15 minutes depending on your setup
**Difficulty**: Easy (basic terminal knowledge helpful)
