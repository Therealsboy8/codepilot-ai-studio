import { useState, useCallback, useEffect } from 'react'
import { 
  FolderOpen, 
  Save, 
  Plus, 
  Trash2, 
  Play, 
  Settings, 
  Search,
  ChevronLeft,
  ChevronRight,
  PanelLeft,
  PanelRight,
  Monitor,
  FilePlus,
  FolderPlus
} from 'lucide-react'
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels'
import { FileTree } from './components/FileTree'
import { Editor } from './components/Editor'
import { ChatPanel } from './components/ChatPanel'
import { Terminal } from './components/Terminal'
import { useFileSystem } from './hooks/useFileSystem'
import { useAI } from './hooks/useAI'
import { Button } from './components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./components/ui/dialog"
import { Input } from "./components/ui/input"
import { Label } from "./components/ui/label"

export default function App() {
  const isElectron = !!window.electron

  const {
    currentFolder,
    fileTree,
    openFiles,
    activeFilePath,
    selectFolder,
    openFile,
    closeFile,
    updateFileContent,
    saveFile,
    createFile,
    createFolder,
    deleteFile,
    setActiveFilePath,
    getActiveFile
  } = useFileSystem()

  const {
    messages,
    isProcessing,
    sendMessage,
    clearMessages
  } = useAI()

  const [isSidebarVisible, setIsSidebarVisible] = useState(true)
  const [isAIPanelVisible, setIsAIPanelVisible] = useState(true)
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set())
  
  // New File/Folder state
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [createType, setCreateType] = useState<'file' | 'folder'>('file')
  const [newItemName, setNewItemName] = useState('')

  const handleFolderExpand = useCallback((path: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev)
      if (next.has(path)) {
        next.delete(path)
      } else {
        next.add(path)
      }
      return next
    })
  }, [])

  const handleSendMessage = async (content: string) => {
    const activeFile = getActiveFile()
    await sendMessage(content, {
      files: activeFile ? [activeFile] : []
    })
  }

  const handleCreateItem = async () => {
    if (!currentFolder || !newItemName) return
    
    try {
      if (createType === 'file') {
        await createFile(currentFolder, newItemName)
      } else {
        await createFolder(currentFolder, newItemName)
      }
      setIsCreateDialogOpen(false)
      setNewItemName('')
    } catch (error) {
      console.error('Failed to create item:', error)
    }
  }

  const activeFile = getActiveFile()

  if (!isElectron) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-zinc-950 text-white p-8 text-center">
        <Monitor size={64} className="mb-6 text-zinc-500" />
        <h1 className="text-3xl font-bold mb-4">CodePilot AI Studio</h1>
        <p className="text-zinc-400 mb-8 max-w-md">
          This is a pure desktop IDE and cannot be run directly in the browser. 
          Please download and install the desktop application to get started.
        </p>
        <div className="flex gap-4">
          <Button asChild className="bg-white text-black hover:bg-zinc-200">
            <a href="https://github.com/Therealsboy8/codepilot-ai-studio/releases/latest">
              Download for Windows
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a href="https://github.com/Therealsboy8/codepilot-ai-studio">
              View on GitHub
            </a>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="ide-container">
      {/* Header */}
      <header className="ide-header">
        <div className="ide-header-left">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsSidebarVisible(!isSidebarVisible)}
            className={!isSidebarVisible ? 'text-zinc-500' : ''}
          >
            <PanelLeft size={18} />
          </Button>
          <div className="project-name">
            {currentFolder ? currentFolder.split('/').pop() : 'No Project Open'}
          </div>
        </div>

        <div className="ide-header-right">
          <Button variant="ghost" size="sm" onClick={selectFolder} className="gap-2">
            <FolderOpen size={16} />
            Open Folder
          </Button>
          {activeFile && (
            <Button variant="ghost" size="sm" onClick={() => saveFile(activeFile.path)} className="gap-2">
              <Save size={16} />
              Save
            </Button>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsAIPanelVisible(!isAIPanelVisible)}
            className={!isAIPanelVisible ? 'text-zinc-500' : ''}
          >
            <PanelRight size={18} />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="ide-content">
        <PanelGroup direction="horizontal">
          {/* File Explorer Sidebar */}
          {isSidebarVisible && (
            <>
              <Panel defaultSize={20} minSize={15}>
                <div className="sidebar">
                  <div className="sidebar-header">
                    <span>Explorer</span>
                    <div className="flex gap-1 ml-auto">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6"
                        onClick={() => {
                          setCreateType('file')
                          setIsCreateDialogOpen(true)
                        }}
                      >
                        <FilePlus size={14} />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6"
                        onClick={() => {
                          setCreateType('folder')
                          setIsCreateDialogOpen(true)
                        }}
                      >
                        <FolderPlus size={14} />
                      </Button>
                    </div>
                  </div>
                  <FileTree
                    items={fileTree}
                    onFileClick={openFile}
                    onFolderExpand={handleFolderExpand}
                    expandedFolders={expandedFolders}
                    activeFilePath={activeFilePath}
                  />
                </div>
              </Panel>
              <PanelResizeHandle className="resize-handle" />
            </>
          )}

          {/* Editor & Terminal Area */}
          <Panel defaultSize={isSidebarVisible && isAIPanelVisible ? 60 : 80}>
            <PanelGroup direction="vertical">
              <Panel defaultSize={70} minSize={30}>
                <div className="main-area">
                  {/* Tabs */}
                  <div className="tabs-container">
                    {openFiles.map(file => (
                      <div 
                        key={file.path} 
                        className={`tab ${file.path === activeFilePath ? 'active' : ''}`}
                        onClick={() => setActiveFilePath(file.path)}
                      >
                        <span>{file.name}</span>
                        {file.modified && <span className="w-2 h-2 rounded-full bg-zinc-500" />}
                        <button 
                          className="tab-close" 
                          onClick={(e) => {
                            e.stopPropagation()
                            closeFile(file.path)
                          }}
                        >
                          <ChevronLeft size={14} className="rotate-45" />
                        </button>
                      </div>
                    ))}
                  </div>
                  
                  {/* Editor */}
                  <div className="editor-wrapper">
                    <Editor
                      file={activeFile || null}
                      onChange={(content) => activeFile && updateFileContent(activeFile.path, content)}
                    />
                  </div>
                </div>
              </Panel>
              <PanelResizeHandle className="resize-handle h-1 bg-transparent hover:bg-zinc-800" />
              <Panel defaultSize={30} minSize={10}>
                <Terminal currentFolder={currentFolder} />
              </Panel>
            </PanelGroup>
          </Panel>

          {/* AI Panel */}
          {isAIPanelVisible && (
            <>
              <PanelResizeHandle className="resize-handle" />
              <Panel defaultSize={25} minSize={20}>
                <ChatPanel
                  messages={messages}
                  isProcessing={isProcessing}
                  onSendMessage={handleSendMessage}
                  onClearChat={clearMessages}
                />
              </Panel>
            </>
          )}
        </PanelGroup>
      </div>

      {/* Create File/Folder Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New {createType === 'file' ? 'File' : 'Folder'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                className="col-span-3"
                placeholder={createType === 'file' ? 'index.ts' : 'components'}
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleCreateItem()}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateItem}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
