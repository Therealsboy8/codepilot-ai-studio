import { useState } from 'react'
import { FileItem } from '../types'
import { ChevronRight, ChevronDown, File, Folder, FolderOpen } from 'lucide-react'

interface FileTreeProps {
  items: FileItem[]
  onFileClick: (path: string) => void
  onFolderExpand: (path: string) => void
  expandedFolders: Set<string>
  activeFilePath?: string | null
}

export function FileTree({ items, onFileClick, onFolderExpand, expandedFolders, activeFilePath }: FileTreeProps) {
  return (
    <div className="file-tree">
      {items.map(item => (
        <FileTreeItem
          key={item.path}
          item={item}
          onFileClick={onFileClick}
          onFolderExpand={onFolderExpand}
          expandedFolders={expandedFolders}
          activeFilePath={activeFilePath}
          level={0}
        />
      ))}
    </div>
  )
}

interface FileTreeItemProps {
  item: FileItem
  onFileClick: (path: string) => void
  onFolderExpand: (path: string) => void
  expandedFolders: Set<string>
  activeFilePath?: string | null
  level: number
}

function FileTreeItem({ item, onFileClick, onFolderExpand, expandedFolders, activeFilePath, level }: FileTreeItemProps) {
  const [children, setChildren] = useState<FileItem[]>([])
  const [, setIsLoading] = useState(false)
  const isExpanded = expandedFolders.has(item.path)
  const isActive = activeFilePath === item.path

  const handleClick = async () => {
    if (item.isDirectory) {
      if (!isExpanded && children.length === 0) {
        setIsLoading(true)
        try {
          const items = await window.electron.readDirectory(item.path)
          setChildren(items)
        } catch (error) {
          console.error('Failed to read directory:', error)
        }
        setIsLoading(false)
      }
      onFolderExpand(item.path)
    } else {
      onFileClick(item.path)
    }
  }

  const paddingLeft = level * 12 + 8

  return (
    <>
      <div
        className={`file-tree-item ${isActive ? 'active' : ''}`}
        style={{ paddingLeft: `${paddingLeft}px` }}
        onClick={handleClick}
      >
        {item.isDirectory && (
          <span className="chevron">
            {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </span>
        )}
        {item.isDirectory ? (
          isExpanded ? <FolderOpen size={16} className="icon" /> : <Folder size={16} className="icon" />
        ) : (
          <File size={16} className="icon" />
        )}
        <span className="name">{item.name}</span>
      </div>
      {item.isDirectory && isExpanded && children.map(child => (
        <FileTreeItem
          key={child.path}
          item={child}
          onFileClick={onFileClick}
          onFolderExpand={onFolderExpand}
          expandedFolders={expandedFolders}
          activeFilePath={activeFilePath}
          level={level + 1}
        />
      ))}
    </>
  )
}
