'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send } from 'lucide-react'

interface ChatMessage {
  id: string
  playerName: string
  message: string
  timestamp: number
}

interface ChatProps {
  onSendMessage: (message: string) => void
}

export default function Chat({ onSendMessage }: ChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim()) {
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        playerName: 'Bạn',
        message: input,
        timestamp: Date.now(),
      }
      setMessages((prev) => [...prev, newMessage])
      onSendMessage(input)
      setInput('')
    }
  }

  return (
    <div className="card p-4 flex flex-col h-[500px]">
      <h2 className="text-lg font-bold mb-4">💬 Chat</h2>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-2 mb-4">
        <AnimatePresence>
          {messages.length > 0 ? (
            messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-bg-secondary p-2 rounded text-xs"
              >
                <p className="font-bold text-accent-primary text-xs">{msg.playerName}</p>
                <p className="text-text-primary break-words">{msg.message}</p>
              </motion.div>
            ))
          ) : (
            <p className="text-center text-text-secondary text-xs py-4">
              Chưa có tin nhắn
            </p>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập tin nhắn..."
          className="flex-1 px-3 py-2 bg-bg-secondary border border-white/10 rounded text-xs focus:outline-none focus:border-accent-primary"
        />
        <button
          type="submit"
          className="btn btn-primary flex items-center gap-1 px-3 py-2 text-xs"
        >
          <Send className="w-3 h-3" />
        </button>
      </form>
    </div>
  )
}
