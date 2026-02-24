import { useState, useRef, useEffect } from 'react'
import { Message } from '../types'
import { Send, Bot, User, Loader2, Trash2 } from 'lucide-react'

interface ChatPanelProps {
  messages: Message[]
  isProcessing: boolean
  onSendMessage: (content: string) => void
  onClearChat?: () => void
}

export function ChatPanel({ messages, isProcessing, onSendMessage, onClearChat }: ChatPanelProps) {
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isProcessing) return
    onSendMessage(input.trim())
    setInput('')
  }

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <h3>AI Assistant</h3>
        {messages.length > 0 && onClearChat && (
          <button onClick={onClearChat} className="ml-auto p-1 hover:bg-zinc-800 rounded" title="Clear Chat">
            <Trash2 size={16} className="text-zinc-500" />
          </button>
        )}
      </div>
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <Bot size={48} />
            <p>Ask me anything about your code</p>
            <div className="chat-suggestions">
              <button onClick={() => onSendMessage("Explain this file")}>Explain this file</button>
              <button onClick={() => onSendMessage("Find bugs in this code")}>Find bugs</button>
              <button onClick={() => onSendMessage("Refactor this code")}>Refactor code</button>
            </div>
          </div>
        ) : (
          messages.map(message => (
            <div key={message.id} className={`chat-message ${message.role}`}>
              <div className="message-icon">
                {message.role === 'user' ? <User size={20} /> : <Bot size={20} />}
              </div>
              <div className="message-content">
                <div className="message-text">{message.content}</div>
                <div className="message-time">
                  {message.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))
        )}
        {isProcessing && (
          <div className="chat-message assistant">
            <div className="message-icon">
              <Loader2 size={20} className="animate-spin" />
            </div>
            <div className="message-content">
              <div className="message-text">Thinking...</div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="chat-input-form">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your code..."
          disabled={isProcessing}
          className="chat-input"
        />
        <button type="submit" disabled={!input.trim() || isProcessing} className="chat-send">
          <Send size={20} />
        </button>
      </form>
    </div>
  )
}
