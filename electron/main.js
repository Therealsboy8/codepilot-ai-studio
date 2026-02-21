import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron'
import { join, dirname, basename, extname } from 'path'
import { fileURLToPath } from 'url'
import { promises as fs } from 'fs'
import { spawn } from 'child_process'
import chokidar from 'chokidar'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

let mainWindow = null
const fileWatchers = new Map()

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#09090B',
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    // In production (packaged asar), electron/ and dist/ are sibling folders.
    // electron/main.js → __dirname = <app>/electron
    // Renderer is at <app>/dist/index.html (Vite default output)
    mainWindow.loadFile(join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.codepilot.studio')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// File System Operations
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  })
  return result.canceled ? null : result.filePaths[0]
})

ipcMain.handle('read-directory', async (_, dirPath) => {
  try {
    const items = await fs.readdir(dirPath, { withFileTypes: true })
    return items.map(item => ({
      name: item.name,
      path: join(dirPath, item.name),
      isDirectory: item.isDirectory(),
      isFile: item.isFile()
    }))
  } catch (error) {
    throw new Error(`Failed to read directory: ${error.message}`)
  }
})

ipcMain.handle('read-file', async (_, filePath) => {
  try {
    const content = await fs.readFile(filePath, 'utf-8')
    const stats = await fs.stat(filePath)
    return {
      content,
      path: filePath,
      name: basename(filePath),
      size: stats.size,
      modified: stats.mtime
    }
  } catch (error) {
    throw new Error(`Failed to read file: ${error.message}`)
  }
})

ipcMain.handle('write-file', async (_, { filePath, content }) => {
  try {
    await fs.mkdir(dirname(filePath), { recursive: true })
    await fs.writeFile(filePath, content, 'utf-8')
    return { success: true, path: filePath }
  } catch (error) {
    throw new Error(`Failed to write file: ${error.message}`)
  }
})

ipcMain.handle('delete-file', async (_, filePath) => {
  try {
    await fs.unlink(filePath)
    return { success: true }
  } catch (error) {
    throw new Error(`Failed to delete file: ${error.message}`)
  }
})

ipcMain.handle('create-file', async (_, { dirPath, fileName }) => {
  try {
    const filePath = join(dirPath, fileName)
    await fs.writeFile(filePath, '', 'utf-8')
    return { success: true, path: filePath }
  } catch (error) {
    throw new Error(`Failed to create file: ${error.message}`)
  }
})

ipcMain.handle('create-folder', async (_, { dirPath, folderName }) => {
  try {
    const folderPath = join(dirPath, folderName)
    await fs.mkdir(folderPath, { recursive: true })
    return { success: true, path: folderPath }
  } catch (error) {
    throw new Error(`Failed to create folder: ${error.message}`)
  }
})

ipcMain.handle('rename-file', async (_, { oldPath, newPath }) => {
  try {
    await fs.rename(oldPath, newPath)
    return { success: true, path: newPath }
  } catch (error) {
    throw new Error(`Failed to rename: ${error.message}`)
  }
})

ipcMain.handle('file-exists', async (_, filePath) => {
  try {
    await fs.access(filePath)
    return true
  } catch {
    return false
  }
})

// File Watching
ipcMain.handle('watch-file', (_, filePath) => {
  if (fileWatchers.has(filePath)) {
    return { success: true }
  }

  const watcher = chokidar.watch(filePath, {
    persistent: true,
    ignoreInitial: true
  })

  watcher.on('change', () => {
    mainWindow?.webContents.send('file-changed', filePath)
  })

  fileWatchers.set(filePath, watcher)
  return { success: true }
})

ipcMain.handle('unwatch-file', (_, filePath) => {
  const watcher = fileWatchers.get(filePath)
  if (watcher) {
    watcher.close()
    fileWatchers.delete(filePath)
  }
  return { success: true }
})

// Terminal Operations
ipcMain.handle('execute-command', async (_, { command, cwd }) => {
  return new Promise((resolve) => {
    const child = spawn(command, [], {
      cwd,
      shell: true,
      env: { ...process.env }
    })

    let stdout = ''
    let stderr = ''

    child.stdout.on('data', (data) => {
      const output = data.toString()
      stdout += output
      mainWindow?.webContents.send('command-output', { type: 'stdout', data: output })
    })

    child.stderr.on('data', (data) => {
      const output = data.toString()
      stderr += output
      mainWindow?.webContents.send('command-output', { type: 'stderr', data: output })
    })

    child.on('close', (code) => {
      resolve({ code, stdout, stderr })
    })

    child.on('error', (error) => {
      resolve({ code: 1, stdout, stderr: error.message })
    })
  })
})

// Search Operations
ipcMain.handle('search-in-files', async (_, { dirPath, query, filePattern }) => {
  const results = []
  
  async function searchDir(dir) {
    try {
      const items = await fs.readdir(dir, { withFileTypes: true })
      
      for (const item of items) {
        const fullPath = join(dir, item.name)
        
        if (item.isDirectory()) {
          if (!item.name.startsWith('.') && item.name !== 'node_modules') {
            await searchDir(fullPath)
          }
        } else if (item.isFile()) {
          if (!filePattern || item.name.match(new RegExp(filePattern))) {
            try {
              const content = await fs.readFile(fullPath, 'utf-8')
              const lines = content.split('\n')
              lines.forEach((line, index) => {
                if (line.toLowerCase().includes(query.toLowerCase())) {
                  results.push({
                    file: fullPath,
                    line: index + 1,
                    content: line.trim()
                  })
                }
              })
            } catch {
              // Skip files that can't be read
            }
          }
        }
      }
    } catch {
      // Skip directories that can't be accessed
    }
  }
  
  await searchDir(dirPath)
  return results
})

// Get file stats
ipcMain.handle('get-file-stats', async (_, filePath) => {
  try {
    const stats = await fs.stat(filePath)
    return {
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
      isDirectory: stats.isDirectory(),
      isFile: stats.isFile()
    }
  } catch (error) {
    throw new Error(`Failed to get file stats: ${error.message}`)
  }
})
