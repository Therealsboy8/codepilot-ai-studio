export interface FileItem {
  name: string
  path: string
  isDirectory: boolean
  isFile: boolean
  children?: FileItem[]
  isExpanded?: boolean
}

export interface FileContent {
  content: string
  path: string
  name: string
  size: number
  modified: Date
}

export interface OpenFile {
  path: string
  name: string
  content: string
  originalContent: string
  modified: boolean
  language: string
}

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
}

export interface AIProvider {
  type: 'ollama' | 'openai' | 'anthropic'
  model: string
  apiKey?: string
  baseUrl?: string
}

export interface Permission {
  type: 'file-write' | 'command-execute'
  target: string
  granted: boolean
  timestamp: Date
}

export interface CommandOutput {
  type: 'stdout' | 'stderr'
  data: string
}

export interface SearchResult {
  file: string
  line: number
  content: string
}

export interface DiffLine {
  type: 'add' | 'remove' | 'unchanged'
  content: string
  lineNumber?: number
}

export interface FileChange {
  path: string
  oldContent: string
  newContent: string
  diff: DiffLine[]
}

declare global {
  interface Window {
    electron: {
      selectFolder: () => Promise<string | null>
      readDirectory: (dirPath: string) => Promise<FileItem[]>
      readFile: (filePath: string) => Promise<FileContent>
      writeFile: (filePath: string, content: string) => Promise<{ success: boolean; path: string }>
      deleteFile: (filePath: string) => Promise<{ success: boolean }>
      createFile: (dirPath: string, fileName: string) => Promise<{ success: boolean; path: string }>
      createFolder: (dirPath: string, folderName: string) => Promise<{ success: boolean; path: string }>
      renameFile: (oldPath: string, newPath: string) => Promise<{ success: boolean; path: string }>
      fileExists: (filePath: string) => Promise<boolean>
      getFileStats: (filePath: string) => Promise<any>
      watchFile: (filePath: string) => Promise<{ success: boolean }>
      unwatchFile: (filePath: string) => Promise<{ success: boolean }>
      onFileChanged: (callback: (filePath: string) => void) => void
      executeCommand: (command: string, cwd: string) => Promise<{ code: number; stdout: string; stderr: string }>
      onCommandOutput: (callback: (data: CommandOutput) => void) => void
      searchInFiles: (dirPath: string, query: string, filePattern?: string) => Promise<SearchResult[]>
    }
  }
}
