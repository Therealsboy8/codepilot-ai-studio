import { useEffect, useRef } from 'react'
import * as monaco from 'monaco-editor'
import { OpenFile } from '../types'

interface EditorProps {
  file: OpenFile | null
  onChange: (content: string) => void
}

export function Editor({ file, onChange }: EditorProps) {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Initialize Monaco Editor
    editorRef.current = monaco.editor.create(containerRef.current, {
      value: '',
      language: 'javascript',
      theme: 'vs-dark',
      automaticLayout: true,
      fontSize: 14,
      fontFamily: 'Geist Mono, monospace',
      lineNumbers: 'on',
      minimap: { enabled: true },
      scrollBeyondLastLine: false,
      wordWrap: 'on',
      tabSize: 2,
      insertSpaces: true
    })

    // Listen to content changes
    editorRef.current.onDidChangeModelContent(() => {
      const value = editorRef.current?.getValue() || ''
      onChange(value)
    })

    return () => {
      editorRef.current?.dispose()
    }
  }, [])

  useEffect(() => {
    if (!editorRef.current || !file) return

    const model = editorRef.current.getModel()
    if (model) {
      monaco.editor.setModelLanguage(model, file.language)
      if (model.getValue() !== file.content) {
        model.setValue(file.content)
      }
    }
  }, [file])

  if (!file) {
    return (
      <div className="editor-empty">
        <div className="editor-empty-content">
          <h3>No File Open</h3>
          <p>Select a file from the explorer to start editing</p>
        </div>
      </div>
    )
  }

  return <div ref={containerRef} className="editor-container" />
}
