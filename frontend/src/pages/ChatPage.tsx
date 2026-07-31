import { useState, useRef, useEffect, useCallback } from 'react'
import { sendChat } from '../services/api'
import { renderMarkdown } from '../services/markdown'
import type { ChatMessage } from '../types'

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hola! Soy ScanBot, tu asistente Esika. En que puedo ayudarte?' },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [typing, setTyping] = useState('')
  const fullTextRef = useRef('')
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  const scrollDown = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => { scrollDown() }, [messages, typing, scrollDown])

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  const typeNext = (msgs: ChatMessage[]) => {
    intervalRef.current = setInterval(() => {
      setTyping(prev => {
        const nextLen = prev.length + 1
        if (nextLen >= fullTextRef.current.length) {
          clearInterval(intervalRef.current!)
          intervalRef.current = null
          setTyping('')
          setMessages([...msgs, { role: 'assistant', content: fullTextRef.current }])
          return ''
        }
        return fullTextRef.current.substring(0, nextLen)
      })
    }, 15)
  }

  const handleSend = async () => {
    const msg = input.trim()
    if (!msg || loading) return

    const updated: ChatMessage[] = [...messages, { role: 'user', content: msg }]
    setMessages(updated)
    setInput('')
    setLoading(true)

    try {
      const { response } = await sendChat(msg, messages)
      setLoading(false)
      fullTextRef.current = response
      setTyping(response[0])
      typeNext(updated)
    } catch {
      setLoading(false)
      setMessages([...updated, { role: 'assistant', content: 'Error de conexion con el agente.' }])
    }
  }

  const busy = loading || typing.length > 0

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <h1 className="text-2xl font-bold mb-4">ScanBot</h1>
      <div className="flex-1 overflow-y-auto bg-white rounded-xl p-4 shadow-sm mb-4">
        {messages.map((m, i) => (
          <div key={i} className={`mb-3 flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] px-4 py-3 rounded-xl text-sm ${
                m.role === 'user' ? 'bg-esika text-white' : 'bg-esika-light text-gray-800'
              }`}
              dangerouslySetInnerHTML={{
                __html: m.role === 'assistant' ? renderMarkdown(m.content) : m.content.replace(/\n/g, '<br/>')
              }}
            />
          </div>
        ))}
        {typing && (
          <div className="mb-3 flex justify-start">
            <div
              className="max-w-[85%] px-4 py-3 rounded-xl text-sm bg-esika-light text-gray-800"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(typing) + '<span class="animate-pulse">|</span>' }}
            />
          </div>
        )}
        {loading && (
          <div className="text-gray-400 text-sm animate-pulse mb-3">ScanBot esta escribiendo...</div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="flex gap-2">
        <input
          className="flex-1 p-3 rounded-xl border outline-none focus:ring-2 focus:ring-esika"
          placeholder="Escribi tu mensaje..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          disabled={busy}
        />
        <button
          onClick={handleSend}
          disabled={busy}
          className="bg-esika text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-50 cursor-pointer"
        >
          Enviar
        </button>
      </div>
    </div>
  )
}