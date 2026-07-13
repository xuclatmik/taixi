'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { io, Socket } from 'socket.io-client'
import GamePanel from '@/components/GamePanel'
import BettingArea from '@/components/BettingArea'
import History from '@/components/History'
import Leaderboard from '@/components/Leaderboard'
import Chat from '@/components/Chat'
import Navbar from '@/components/Navbar'
import Notification from '@/components/Notification'
import DiceAnimation from '@/components/DiceAnimation'

interface Player {
  id: string
  name: string
  balance: number
  currentBet: number
  betType: 'TAI' | 'XIU' | null
  socketId: string
}

interface GameRound {
  id: string
  roundNumber: number
  dices: number[]
  total: number
  result: 'TAI' | 'XIU'
  bets: Record<string, { type: 'TAI' | 'XIU'; amount: number }>
  timestamp: number
}

interface NotificationItem {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  message: string
}

export default function Home() {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [playerName, setPlayerName] = useState('')
  const [players, setPlayers] = useState<Player[]>([])
  const [currentRound, setCurrentRound] = useState<GameRound | null>(null)
  const [gameHistory, setGameHistory] = useState<GameRound[]>([])
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [showDiceAnimation, setShowDiceAnimation] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // Initialize Socket.IO
  useEffect(() => {
    const socketInstance = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000', {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    })

    socketInstance.on('players:update', (updatedPlayers: Player[]) => {
      setPlayers(updatedPlayers)
    })

    socketInstance.on('round:result', (round: GameRound) => {
      setCurrentRound(round)
      setGameHistory((prev) => [round, ...prev].slice(0, 50))
      setShowDiceAnimation(true)
      setTimeout(() => setShowDiceAnimation(false), 3000)
    })

    socketInstance.on('notification', (data: { type: string; message: string }) => {
      addNotification(data.message, data.type as any)
    })

    socketInstance.on('connect', () => {
      console.log('✅ Connected to server')
      addNotification('Kết nối thành công', 'success')
    })

    socketInstance.on('disconnect', () => {
      console.log('❌ Disconnected from server')
      addNotification('Mất kết nối', 'error')
    })

    setSocket(socketInstance)

    return () => {
      socketInstance.disconnect()
    }
  }, [])

  const addNotification = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    const id = Date.now().toString()
    const notification: NotificationItem = { id, message, type }
    setNotifications((prev) => [...prev, notification])
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id))
    }, 3000)
  }

  const handleJoinGame = (e: React.FormEvent) => {
    e.preventDefault()
    if (socket && playerName.trim()) {
      socket.emit('player:join', playerName.trim())
      setPlayerName('')
    }
  }

  const handlePlaceBet = (betType: 'TAI' | 'XIU', amount: number) => {
    if (socket && amount > 0) {
      socket.emit('bet:place', { betType, amount })
    }
  }

  const handleSendChat = (message: string) => {
    if (socket) {
      socket.emit('chat:send', message)
    }
  }

  const currentPlayer = players.find((p) => p.socketId === socket?.id)

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-primary to-bg-secondary">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-secondary/10 rounded-full blur-3xl"></div>
      </div>

      {/* Navbar */}
      <Navbar currentPlayer={currentPlayer} />

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        {!currentPlayer ? (
          // Join Game Form
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center justify-center min-h-[80vh]"
          >
            <div className="card p-12 max-w-md w-full">
              <h1 className="text-4xl font-bold text-center mb-2 text-gradient">
                Tài Xỉu Game
              </h1>
              <p className="text-text-secondary text-center mb-8">
                Tham gia và chơi cùng 10 người chơi khác
              </p>

              <form onSubmit={handleJoinGame} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Tên của bạn</label>
                  <input
                    ref={inputRef}
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Nhập tên (hoặc để trống = random)"
                    className="w-full px-4 py-3 bg-bg-secondary border border-white/10 rounded-lg focus:outline-none focus:border-accent-primary transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!socket || players.length >= 10}
                  className="w-full btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {players.length >= 10 ? 'Phòng đầy (10/10)' : 'Tham gia chơi'}
                </button>
              </form>

              <div className="mt-8 p-4 bg-bg-secondary rounded-lg border border-white/5">
                <p className="text-xs text-text-secondary mb-2">📊 Người chơi online: {players.length}/10</p>
                <div className="space-y-1">
                  {players.slice(0, 5).map((p) => (
                    <p key={p.id} className="text-xs text-text-secondary">
                      • {p.name}: {p.balance.toLocaleString()} xu
                    </p>
                  ))}
                  {players.length > 5 && (
                    <p className="text-xs text-text-secondary">• +{players.length - 5} người khác...</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          // Game Area
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Game Panel + Betting */}
            <div className="lg:col-span-2 space-y-6">
              <GamePanel currentRound={currentRound} />
              <BettingArea onBet={handlePlaceBet} currentPlayer={currentPlayer} />
              {showDiceAnimation && currentRound && (
                <DiceAnimation round={currentRound} />
              )}
              <History rounds={gameHistory} />
            </div>

            {/* Right: Leaderboard + Chat */}
            <div className="space-y-6">
              <Leaderboard players={players} currentPlayerId={currentPlayer.id} />
              <Chat onSendMessage={handleSendChat} />
            </div>
          </div>
        )}
      </main>

      {/* Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        <AnimatePresence>
          {notifications.map((notif) => (
            <Notification key={notif.id} notification={notif} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
