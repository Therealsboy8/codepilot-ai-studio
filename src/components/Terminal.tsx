import { useEffect, useRef, useState } from 'react'
import { Terminal as TerminalIcon, X } from 'lucide-react'

interface TerminalProps {
  currentFolder: string | null
}

export function Terminal({ currentFolder }: TerminalProps) {
  const [output, setOutput] = useState<string[]>([])
  const [input, setInput] = useState('')
  const [isExecuting, setIsExecuting] = useState(false)
  const outputRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Listen for command output
    window.electron.onCommandOutput((data) => {
      setOutput(prev => [...prev, data.data])
    })
  }, [])

  useEffect(() => {
    // Auto-scroll to bottom
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [output])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !currentFolder) return

    const command = input.trim()
    setInput('')
    setOutput(prev => [...prev, `$ ${command}\n`])
    setIsExecuting(true)

    try {
      const result = await window.electron.executeCommand(command, currentFolder)
      if (result.code !== 0) {
        setOutput(prev => [...prev, `Error: Command exited with code ${result.code}\n`])
      }
    } catch (error: any) {
      setOutput(prev => [...prev, `Error: ${error.message}\n`])
    } finally {
      setIsExecuting(false)
    }
  }

  const clearTerminal = () => {
    setOutput([])
  }

  return (
    <div className="terminal">
      <div className="terminal-header">
        <div className="terminal-title">
          <TerminalIcon size={16} />
          <span>Terminal</span>
        </div>
        <button onClick={clearTerminal} className="terminal-clear" title="Clear">
          <X size={16} />
        </button>
      </div>
      <div ref={outputRef} className="terminal-output">
        {output.map((line, i) => (
          <div key={i} className="terminal-line">{line}</div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="terminal-input-container">
        <span className="terminal-prompt">$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={currentFolder ? "Enter command..." : "Open a folder first"}
          disabled={!currentFolder || isExecuting}
          className="terminal-input"
        />
      </form>
    </div>
  )
}
