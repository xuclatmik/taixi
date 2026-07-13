import express from 'express'
import { Server } from 'socket.io'
import cors from 'cors'
import dotenv from 'dotenv'
import http from 'http'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())

// Create HTTP server
const server = http.createServer(app)

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: process.env.SOCKET_CORS || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
})

// Types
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

// In-memory storage
const players = new Map<string, Player>()
const gameRounds: GameRound[] = []
let roundNumber = 1

// REST API endpoints
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' })
})

app.get('/api/players', (req, res) => {
  const playersList = Array.from(players.values())
  res.json(playersList)
})

app.get('/api/rounds', (req, res) => {
  res.json(gameRounds.slice(-50))
})

// Socket.IO events
io.on('connection', (socket) => {
  console.log(`\n✅ Player connected: ${socket.id}`)

  // Player joins
  socket.on('player:join', (playerName: string) => {
    const player: Player = {
      id: socket.id,
      name: playerName || `Player#${Math.floor(Math.random() * 9000) + 1000}`,
      balance: 1000000,
      currentBet: 0,
      betType: null,
      socketId: socket.id,
    }

    players.set(socket.id, player)

    console.log(`📊 Players online: ${players.size}`)
    console.log(`🎮 ${player.name} joined with ${player.balance.toLocaleString()} xu`)

    io.emit('players:update', Array.from(players.values()))
    io.emit('notification', {
      type: 'info',
      message: `${player.name} vừa tham gia phòng`,
    })
  })

  // Player places bet
  socket.on('bet:place', (data: { betType: 'TAI' | 'XIU'; amount: number }) => {
    const player = players.get(socket.id)
    if (!player) return

    if (player.balance < data.amount) {
      socket.emit('notification', {
        type: 'error',
        message: 'Không đủ xu!',
      })
      return
    }

    player.currentBet = data.amount
    player.betType = data.betType
    player.balance -= data.amount

    console.log(`💰 ${player.name} đặt cược ${data.amount} xu vào ${data.betType}`)

    io.emit('players:update', Array.from(players.values()))
    io.emit('notification', {
      type: 'info',
      message: `${player.name} đặt cược ${data.amount} xu vào ${data.betType}`,
    })
  })

  // Player disconnects
  socket.on('disconnect', () => {
    const player = players.get(socket.id)
    if (player) {
      console.log(`❌ ${player.name} đã rời phòng`)
      players.delete(socket.id)
      io.emit('players:update', Array.from(players.values()))
      io.emit('notification', {
        type: 'warning',
        message: `${player.name} đã rời phòng`,
      })
    }
  })

  // Chat
  socket.on('chat:send', (message: string) => {
    const player = players.get(socket.id)
    if (player) {
      io.emit('chat:message', {
        playerId: player.id,
        playerName: player.name,
        message,
        timestamp: Date.now(),
      })
    }
  })
})

// Game loop - mỗi 30 giây
setInterval(() => {
  const dices = [
    Math.floor(Math.random() * 6) + 1,
    Math.floor(Math.random() * 6) + 1,
    Math.floor(Math.random() * 6) + 1,
  ]
  const total = dices.reduce((a, b) => a + b, 0)
  const result: 'TAI' | 'XIU' = total > 10 ? 'TAI' : 'XIU'

  // Tính tiền thắng/thua
  players.forEach((player) => {
    if (player.currentBet > 0 && player.betType) {
      if (player.betType === result) {
        player.balance += player.currentBet * 2
        console.log(`🎉 ${player.name} thắng ${player.currentBet * 2} xu`)
      } else {
        console.log(`😢 ${player.name} thua ${player.currentBet} xu`)
      }
    }
    player.currentBet = 0
    player.betType = null
  })

  // Lưu round
  const round: GameRound = {
    id: `round-${roundNumber}`,
    roundNumber,
    dices,
    total,
    result,
    bets: {},
    timestamp: Date.now(),
  }
  gameRounds.push(round)
  if (gameRounds.length > 100) gameRounds.shift()

  roundNumber++

  // Broadcast kết quả
  io.emit('round:result', round)
  io.emit('players:update', Array.from(players.values()))

  console.log(`\n🎲 Round ${round.roundNumber}: [${dices.join(', ')}] = ${total} (${result})\n`)
}, 30000)

// Start server
server.listen(PORT, () => {
  console.log(`\n🚀 Taixi Game Backend running on http://localhost:${PORT}`)
  console.log(`✅ Socket.IO ready for connections\n`)
})
