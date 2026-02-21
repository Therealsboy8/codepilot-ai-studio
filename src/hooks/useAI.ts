import { useState, useCallback, useRef } from 'react'
import { Message, AIProvider } from '../types'

export function useAI() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [provider, setProvider] = useState<AIProvider>({
    type: 'ollama',
    model: 'codellama',
    baseUrl: 'http://localhost:11434'
  })
  const abortControllerRef = useRef<AbortController | null>(null)

  const sendMessage = useCallback(async (content: string, context?: { files?: any[], command?: string }) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setIsProcessing(true)

    try {
      let response = ''
      
      if (provider.type === 'ollama') {
        response = await sendToOllama(content, context)
      } else if (provider.type === 'openai') {
        response = await sendToOpenAI(content, context)
      } else if (provider.type === 'anthropic') {
        response = await sendToAnthropic(content, context)
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])
      return assistantMessage
    } catch (error: any) {
      console.error('AI Error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Error: ${error.message || 'Failed to get response'}`,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
      throw error
    } finally {
      setIsProcessing(false)
    }
  }, [provider])

  const sendToOllama = async (content: string, context?: any) => {
    const systemPrompt = buildSystemPrompt(context)
    
    const response = await fetch(`${provider.baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: provider.model,
        prompt: `${systemPrompt}\n\nUser: ${content}\n\nAssistant:`,
        stream: false
      })
    })

    if (!response.ok) {
      throw new Error('Ollama API request failed')
    }

    const data = await response.json()
    return data.response
  }

  const sendToOpenAI = async (content: string, context?: any) => {
    if (!provider.apiKey) {
      throw new Error('OpenAI API key not configured')
    }

    const systemPrompt = buildSystemPrompt(context)
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${provider.apiKey}`
      },
      body: JSON.stringify({
        model: provider.model || 'gpt-4',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content }
        ]
      })
    })

    if (!response.ok) {
      throw new Error('OpenAI API request failed')
    }

    const data = await response.json()
    return data.choices[0].message.content
  }

  const sendToAnthropic = async (content: string, context?: any) => {
    if (!provider.apiKey) {
      throw new Error('Anthropic API key not configured')
    }

    const systemPrompt = buildSystemPrompt(context)
    
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': provider.apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: provider.model || 'claude-3-sonnet-20240229',
        max_tokens: 4096,
        system: systemPrompt,
        messages: [{ role: 'user', content }]
      })
    })

    if (!response.ok) {
      throw new Error('Anthropic API request failed')
    }

    const data = await response.json()
    return data.content[0].text
  }

  const buildSystemPrompt = (context?: any) => {
    let prompt = `You are CodePilot, an expert AI coding assistant. You help developers write, edit, and understand code.

CRITICAL RULES:
- NEVER invent files, folders, or APIs that don't exist
- ONLY reference files after confirming they exist in the project
- If a file is missing, ask before creating it
- If unsure, ask clarification questions
- Always explain what will change before making changes
- All edits must be explicit and traceable

Your responses should be:
- Precise and actionable
- Based on actual project context
- Safe and reversible
- Clear about any assumptions`

    if (context?.files && context.files.length > 0) {
      prompt += '\n\nCURRENT PROJECT CONTEXT:\n'
      context.files.forEach((file: any) => {
        prompt += `\nFile: ${file.path}\n\`\`\`${file.language}\n${file.content}\n\`\`\`\n`
      })
    }

    return prompt
  }

  const clearMessages = useCallback(() => {
    setMessages([])
  }, [])

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsProcessing(false)
  }, [])

  return {
    messages,
    isProcessing,
    provider,
    setProvider,
    sendMessage,
    clearMessages,
    stopGeneration
  }
}
