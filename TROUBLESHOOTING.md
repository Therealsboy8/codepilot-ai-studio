# Troubleshooting Guide

Common issues and solutions for CodePilot AI Studio.

## Installation Issues

### "npm install" fails

**Symptoms**: Error messages during `npm install`

**Solutions**:
```bash
# Clear npm cache
npm cache clean --force

# Delete lock file and retry
rm package-lock.json
npm install

# Try different package manager
yarn install
# or
bun install
```

### "Electron failed to install"

**Symptoms**: Electron download errors

**Solutions**:
```bash
# Set npm proxy (if behind firewall)
npm config set proxy http://proxy.company.com:8080
npm config set https-proxy http://proxy.company.com:8080

# Or download manually
npm install electron --verbose
```

## Runtime Issues

### App won't start

**Symptoms**: Nothing happens when running `npm run dev`

**Check**:
1. Node.js version: `node --version` (must be 18+)
2. Dependencies installed: `ls node_modules/electron`
3. Ports available: Check if port 5173 is free

**Solutions**:
```bash
# Rebuild everything
rm -rf dist node_modules
npm install
npm run dev
```

### White/blank screen on startup

**Symptoms**: App window opens but shows nothing

**Causes**:
- Vite dev server not starting
- React app failed to load
- Monaco Editor loading issues

**Solutions**:
1. Check terminal for error messages
2. Open DevTools: View → Toggle Developer Tools
3. Check browser console for errors
4. Try: `npm run build && npm run preview`

### "Failed to load resource" errors

**Symptoms**: 404 errors in console

**Solution**: Monaco Editor paths may be incorrect
```bash
# Rebuild with proper paths
npm run build
```

## File System Issues

### "Failed to read directory"

**Symptoms**: Can't open folders or see files

**Causes**:
- Insufficient permissions
- Folder doesn't exist
- Special characters in path

**Solutions**:
1. **Check permissions**:
   - Windows: Right-click folder → Properties → Security
   - Mac/Linux: `ls -la /path/to/folder`
   
2. **Try a different folder**:
   - Start with your home directory
   - Avoid system folders (C:\Windows, /System, etc.)

3. **Check path**:
   - Avoid special characters: `<>:"|?*`
   - Use absolute paths

### "Permission denied" when saving files

**Symptoms**: Can't save changes to files

**Solutions**:
1. **Run with proper permissions**:
   - Don't edit system files
   - Check file is not read-only
   
2. **File in use**:
   - Close other editors (VS Code, etc.)
   - Check file isn't locked

### File changes not appearing

**Symptoms**: File tree doesn't update after changes

**Solutions**:
1. **Refresh manually**: Close and reopen folder
2. **Check file watcher**: May be disabled
3. **File system limits**: 
   - Mac: `sysctl kern.maxfilesperproc`
   - Linux: `cat /proc/sys/fs/inotify/max_user_watches`

## AI / LLM Issues

### "Ollama connection failed"

**Symptoms**: AI requests fail with connection errors

**Diagnose**:
```bash
# Check if Ollama is running
ollama list

# Check if serving
curl http://localhost:11434/api/tags

# Check logs
ollama logs
```

**Solutions**:
1. **Start Ollama**:
   ```bash
   ollama serve
   ```

2. **Verify model exists**:
   ```bash
   ollama list
   # If empty:
   ollama pull codellama
   ```

3. **Check port**:
   - Default: `http://localhost:11434`
   - Settings → Base URL → Verify

4. **Firewall**:
   - Allow port 11434
   - Check antivirus isn't blocking

### "Model not found"

**Symptoms**: "model 'xyz' not found" error

**Solution**:
```bash
# List available models
ollama list

# Pull the model you need
ollama pull codellama
ollama pull deepseek-coder
ollama pull mistral
```

### "OpenAI API key invalid"

**Symptoms**: 401 or 403 errors

**Solutions**:
1. **Verify key format**: Should start with `sk-`
2. **Check key is active**: Visit https://platform.openai.com/api-keys
3. **Check credits**: Ensure account has balance
4. **Re-enter key**: Copy-paste carefully, no extra spaces

### AI responses are slow

**Symptoms**: Long delays before AI responds

**Causes**:
- Large code files in context
- Slow model (local)
- Network latency (cloud)

**Solutions**:
1. **For local models**:
   - Use smaller model: `codellama:7b` vs `codellama:13b`
   - Close other apps to free RAM
   - Enable GPU acceleration in Ollama

2. **For cloud models**:
   - Check internet connection
   - Try different provider
   - Reduce context (close unused files)

### AI gives incorrect suggestions

**Symptoms**: AI proposes wrong or hallucinated code

**Solutions**:
1. **Provide more context**: Open related files
2. **Be specific**: "Fix the bug in line 42" vs "fix this"
3. **Verify suggestions**: Always review AI output
4. **Try different model**: Some are better for code

## Editor Issues

### Monaco Editor not loading

**Symptoms**: Editor area is blank

**Solutions**:
```bash
# Reinstall Monaco
npm uninstall monaco-editor
npm install monaco-editor@latest

# Clear cache
rm -rf dist
npm run dev
```

### Syntax highlighting not working

**Symptoms**: All code appears same color

**Solutions**:
1. **Check file extension**: `.js`, `.ts`, `.py`, etc.
2. **Restart editor**: Close and reopen file
3. **Check Monaco theme**: Settings → Editor theme

### Can't type in editor

**Symptoms**: Editor is read-only

**Causes**:
- File permissions
- Editor in read-only mode

**Solutions**:
1. Check file isn't read-only
2. Reload file
3. Check console for errors

## Terminal Issues

### Terminal not showing output

**Symptoms**: Commands run but no output visible

**Solutions**:
1. **Check command**: Try `echo hello`
2. **Check terminal path**: Verify correct working directory
3. **Restart app**: Terminal state may be corrupted

### "Command not found"

**Symptoms**: System commands don't work

**Causes**:
- PATH not set correctly
- Command doesn't exist
- Wrong OS (e.g., `ls` on Windows)

**Solutions**:
1. **Check PATH**:
   - Windows: `echo %PATH%`
   - Mac/Linux: `echo $PATH`

2. **Use correct commands**:
   - Windows: `dir` instead of `ls`
   - Mac/Linux: `ls` instead of `dir`

### Terminal freezes

**Symptoms**: Terminal stops responding

**Solutions**:
1. **Clear terminal**: Click X button
2. **Kill process**: Ctrl+C
3. **Restart app**

## Performance Issues

### App is slow/laggy

**Causes**:
- Too many files open
- Large files
- File watching overhead
- Insufficient RAM

**Solutions**:
1. **Close unused files**: Keep < 10 tabs open
2. **Ignore large folders**: node_modules, .git, build
3. **Increase RAM allocation**: Close other apps
4. **Disable file watching**: If not needed

### High CPU usage

**Causes**:
- AI model running
- File watching
- Monaco syntax highlighting

**Solutions**:
1. **Check AI**: Stop AI if not in use
2. **Limit file watching**: Close folders when done
3. **Disable minimap**: Settings → Editor → Minimap

### High RAM usage

**Causes**:
- Monaco Editor instances
- Ollama model loaded
- Many files open

**Solutions**:
1. **Close unused files**
2. **Restart app** to clear memory
3. **Use smaller AI model**

## Build Issues

### "electron-builder" fails

**Symptoms**: Errors when running `npm run dist`

**Solutions**:
```bash
# Install build dependencies
# Windows: Windows Build Tools
npm install --global windows-build-tools

# Mac: Xcode Command Line Tools
xcode-select --install

# Linux: Build essentials
sudo apt-get install build-essential
```

### "Code signing" errors (macOS)

**Symptoms**: Can't create .dmg on macOS

**Solutions**:
1. **For development**: Skip code signing
   ```bash
   # In package.json, add to "mac" section:
   "identity": null
   ```

2. **For distribution**: Get Apple Developer certificate

### "Icon not found" errors

**Symptoms**: Build complains about missing icon

**Solutions**:
1. Create icon files:
   - Windows: `build/icon.ico`
   - Mac: `build/icon.icns`
   - Linux: `build/icon.png`

2. Or remove icon from `package.json` build config

## Platform-Specific Issues

### Windows: "Script execution disabled"

**Symptoms**: Can't run npm scripts

**Solution**:
```powershell
# Run as Administrator
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

### macOS: "App is damaged and can't be opened"

**Symptoms**: Can't open built .app file

**Solution**:
```bash
# Remove quarantine attribute
xattr -cr "/Applications/CodePilot AI Studio.app"
```

### Linux: "libappindicator" missing

**Symptoms**: App won't start on Linux

**Solution**:
```bash
# Ubuntu/Debian
sudo apt-get install libappindicator3-1

# Fedora
sudo dnf install libappindicator-gtk3
```

## Getting More Help

If none of these solutions work:

1. **Check logs**:
   - App logs: Help → Toggle Developer Tools → Console
   - Electron logs: Check terminal output

2. **Search existing issues**:
   - GitHub issues
   - Stack Overflow

3. **Create new issue**:
   - Describe the problem
   - Include error messages
   - Specify OS and versions
   - Provide steps to reproduce

4. **Review code**:
   - The codebase is well-commented
   - Check relevant files for clues

---

**Still stuck?** Open a GitHub issue with:
- OS and version
- Node.js version (`node --version`)
- Full error message
- Steps to reproduce
