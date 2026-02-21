import { useState, useCallback } from 'react'
import type { FileItem, OpenFile } from '../types'

export function useFileSystem() {
  const [currentFolder, setCurrentFolder] = useState<string | null>(null)
  const [fileTree, setFileTree] = useState<FileItem[]>([])
  const [openFiles, setOpenFiles] = useState<OpenFile[]>([])
  const [activeFilePath, setActiveFilePath] = useState<string | null>(null)

  const selectFolder = useCallback(async () => {
    const folder = await window.electron.selectFolder()
    if (folder) {
      setCurrentFolder(folder)
      await loadFileTree(folder)
    }
    return folder
  }, [])

  const loadFileTree = useCallback(async (dirPath: string) => {
    try {
      const items = await window.electron.readDirectory(dirPath)
      setFileTree(items)
      return items
    } catch (error) {
      console.error('Failed to load file tree:', error)
      return []
    }
  }, [])

  const openFile = useCallback(async (filePath: string) => {
    // Check if file is already open
    const existingFile = openFiles.find(f => f.path === filePath)
    if (existingFile) {
      setActiveFilePath(filePath)
      return existingFile
    }

    try {
      const fileData = await window.electron.readFile(filePath)
      const language = getLanguageFromPath(filePath)
      
      const newFile: OpenFile = {
        path: filePath,
        name: fileData.name,
        content: fileData.content,
        originalContent: fileData.content,
        modified: false,
        language
      }

      setOpenFiles(prev => [...prev, newFile])
      setActiveFilePath(filePath)
      
      // Watch file for external changes
      await window.electron.watchFile(filePath)
      
      return newFile
    } catch (error) {
      console.error('Failed to open file:', error)
      throw error
    }
  }, [openFiles])

  const closeFile = useCallback((filePath: string) => {
    setOpenFiles(prev => prev.filter(f => f.path !== filePath))
    window.electron.unwatchFile(filePath)
    
    if (activeFilePath === filePath) {
      const remaining = openFiles.filter(f => f.path !== filePath)
      setActiveFilePath(remaining.length > 0 ? remaining[0].path : null)
    }
  }, [openFiles, activeFilePath])

  const updateFileContent = useCallback((filePath: string, content: string) => {
    setOpenFiles(prev => prev.map(file => {
      if (file.path === filePath) {
        return {
          ...file,
          content,
          modified: content !== file.originalContent
        }
      }
      return file
    }))
  }, [])

  const saveFile = useCallback(async (filePath: string) => {
    const file = openFiles.find(f => f.path === filePath)
    if (!file) return

    try {
      await window.electron.writeFile(filePath, file.content)
      setOpenFiles(prev => prev.map(f => {
        if (f.path === filePath) {
          return { ...f, originalContent: f.content, modified: false }
        }
        return f
      }))
      return true
    } catch (error) {
      console.error('Failed to save file:', error)
      throw error
    }
  }, [openFiles])

  const createFile = useCallback(async (dirPath: string, fileName: string) => {
    try {
      const result = await window.electron.createFile(dirPath, fileName)
      await loadFileTree(currentFolder!)
      return result
    } catch (error) {
      console.error('Failed to create file:', error)
      throw error
    }
  }, [currentFolder, loadFileTree])

  const createFolder = useCallback(async (dirPath: string, folderName: string) => {
    try {
      const result = await window.electron.createFolder(dirPath, folderName)
      await loadFileTree(currentFolder!)
      return result
    } catch (error) {
      console.error('Failed to create folder:', error)
      throw error
    }
  }, [currentFolder, loadFileTree])

  const deleteFile = useCallback(async (filePath: string) => {
    try {
      await window.electron.deleteFile(filePath)
      closeFile(filePath)
      await loadFileTree(currentFolder!)
      return true
    } catch (error) {
      console.error('Failed to delete file:', error)
      throw error
    }
  }, [currentFolder, loadFileTree, closeFile])

  const getActiveFile = useCallback(() => {
    return openFiles.find(f => f.path === activeFilePath)
  }, [openFiles, activeFilePath])

  return {
    currentFolder,
    fileTree,
    openFiles,
    activeFilePath,
    selectFolder,
    loadFileTree,
    openFile,
    closeFile,
    updateFileContent,
    saveFile,
    createFile,
    createFolder,
    deleteFile,
    setActiveFilePath,
    getActiveFile
  }
}

function getLanguageFromPath(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase()
  const languageMap: Record<string, string> = {
    js: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    py: 'python',
    html: 'html',
    css: 'css',
    scss: 'scss',
    json: 'json',
    md: 'markdown',
    yaml: 'yaml',
    yml: 'yaml',
    xml: 'xml',
    sh: 'shell',
    bash: 'shell',
    sql: 'sql',
    go: 'go',
    rs: 'rust',
    java: 'java',
    c: 'c',
    cpp: 'cpp',
    h: 'c',
    hpp: 'cpp'
  }
  return languageMap[ext || ''] || 'plaintext'
}
