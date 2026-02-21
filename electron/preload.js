import { contextBridge, ipcRenderer } from 'electron'

const api = {
  // Folder & File Operations
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  readDirectory: (dirPath) => ipcRenderer.invoke('read-directory', dirPath),
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke('write-file', { filePath, content }),
  deleteFile: (filePath) => ipcRenderer.invoke('delete-file', filePath),
  createFile: (dirPath, fileName) => ipcRenderer.invoke('create-file', { dirPath, fileName }),
  createFolder: (dirPath, folderName) => ipcRenderer.invoke('create-folder', { dirPath, folderName }),
  renameFile: (oldPath, newPath) => ipcRenderer.invoke('rename-file', { oldPath, newPath }),
  fileExists: (filePath) => ipcRenderer.invoke('file-exists', filePath),
  getFileStats: (filePath) => ipcRenderer.invoke('get-file-stats', filePath),

  // File Watching
  watchFile: (filePath) => ipcRenderer.invoke('watch-file', filePath),
  unwatchFile: (filePath) => ipcRenderer.invoke('unwatch-file', filePath),
  onFileChanged: (callback) => {
    ipcRenderer.on('file-changed', (_, filePath) => callback(filePath))
  },

  // Terminal
  executeCommand: (command, cwd) => ipcRenderer.invoke('execute-command', { command, cwd }),
  onCommandOutput: (callback) => {
    ipcRenderer.on('command-output', (_, data) => callback(data))
  },

  // Search
  searchInFiles: (dirPath, query, filePattern) => 
    ipcRenderer.invoke('search-in-files', { dirPath, query, filePattern })
}

contextBridge.exposeInMainWorld('electron', api)
