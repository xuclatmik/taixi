'use client'

import { motion } from 'framer-motion'

interface GameRound {
  id: string
  roundNumber: number
  dices: number[]
  total: number
  result: 'TAI' | 'XIU'
  bets: Record<string, { type: 'TAI' | 'XIU'; amount: number }>
  timestamp: number
}

interface GamePanelProps {
  currentRound: GameRound | null
}

export default function GamePanel({ currentRound }: GamePanelProps) {
  return (
    <div className="card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">🎲 Phiên Hiện Tại</h2>
        {currentRound && (
          <span className="text-xs font-mono text-text-secondary">
            Round #{currentRound.roundNumber}
          </span>
        )}
      </div>

      {currentRound ? (
        <motion.div
          key={currentRound.id}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-4"
        >
          {/* Dice Display */}
          <div className="flex justify-center gap-4">
            {currentRound.dices.map((dice, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: i * 0.1 }}
                className="w-16 h-16 rounded-lg bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-3xl font-bold shadow-lg glow-blue"
              >
                {dice}
              </motion.div>
            ))}
          </div>

          {/* Result */}
          <div className="text-center space-y-2">
            <p className="text-text-secondary text-sm">Tổng điểm</p>
            <p className="text-4xl font-bold text-gradient">{currentRound.total}</p>
            <motion.p
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`text-2xl font-bold ${
                currentRound.result === 'TAI' ? 'text-accent-success' : 'text-accent-danger'
              }`}
            >
              {currentRound.result === 'TAI' ? '🔺 TÀI' : '🔻 XỈU'}
            </motion.p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-bg-secondary p-3 rounded-lg border border-white/5">
              <p className="text-xs text-text-secondary">Lớn/Nhỏ</p>
              <p className="text-sm font-bold">
                {currentRound.total > 10 ? '🔺 Lớn (>10)' : '🔻 Nhỏ (≤10)'}
              </p>
            </div>
            <div className="bg-bg-secondary p-3 rounded-lg border border-white/5">
              <p className="text-xs text-text-secondary">Thời gian</p>
              <p className="text-sm font-bold">
                {new Date(currentRound.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="text-center py-12">
          <p className="text-text-secondary animate-pulse">Chờ phiên chơi tiếp theo...</p>
        </div>
      )}
    </div>
  )
}
