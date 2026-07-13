'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface Player {
  id: string
  name: string
  balance: number
  currentBet: number
  betType: 'TAI' | 'XIU' | null
  socketId: string
}

interface BettingAreaProps {
  onBet: (betType: 'TAI' | 'XIU', amount: number) => void
  currentPlayer: Player
}

const chips = [100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1000000]

export default function BettingArea({ onBet, currentPlayer }: BettingAreaProps) {
  const [selectedAmount, setSelectedAmount] = useState(0)
  const [selectedType, setSelectedType] = useState<'TAI' | 'XIU' | null>(null)

  const handleBet = (type: 'TAI' | 'XIU') => {
    if (selectedAmount > 0 && selectedAmount <= currentPlayer.balance) {
      onBet(type, selectedAmount)
      setSelectedAmount(0)
      setSelectedType(null)
    }
  }

  const handleChipClick = (amount: number) => {
    if (selectedAmount + amount <= currentPlayer.balance) {
      setSelectedAmount(selectedAmount + amount)
    }
  }

  return (
    <div className="card p-6 space-y-6">
      <h2 className="text-2xl font-bold">💰 Đặt Cược</h2>

      {/* Betting Boxes */}
      <div className="grid grid-cols-2 gap-4">
        {/* TAI Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleBet('TAI')}
          disabled={selectedAmount === 0 || selectedAmount > currentPlayer.balance}
          className={`p-8 rounded-xl font-bold text-2xl transition ${
            selectedType === 'TAI'
              ? 'bg-accent-success shadow-glow glow-green'
              : 'bg-gradient-to-br from-bg-secondary to-bg-tertiary border-2 border-accent-success/30 hover:border-accent-success'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          🔺 TÀI
          <div className="text-sm mt-2 text-text-secondary">
            {selectedAmount > 0 ? `+${selectedAmount.toLocaleString()}` : 'Lớn (>10)'}
          </div>
        </motion.button>

        {/* XIU Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleBet('XIU')}
          disabled={selectedAmount === 0 || selectedAmount > currentPlayer.balance}
          className={`p-8 rounded-xl font-bold text-2xl transition ${
            selectedType === 'XIU'
              ? 'bg-accent-danger shadow-glow glow-red'
              : 'bg-gradient-to-br from-bg-secondary to-bg-tertiary border-2 border-accent-danger/30 hover:border-accent-danger'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          🔻 XỈU
          <div className="text-sm mt-2 text-text-secondary">
            {selectedAmount > 0 ? `-${selectedAmount.toLocaleString()}` : 'Nhỏ (≤10)'}
          </div>
        </motion.button>
      </div>

      {/* Betting Amount Display */}
      {selectedAmount > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-bg-secondary p-4 rounded-lg border border-accent-primary/30"
        >
          <p className="text-text-secondary text-sm">Số tiền đặt cược</p>
          <p className="text-3xl font-bold text-accent-primary">
            {selectedAmount.toLocaleString()} xu
          </p>
          <p className="text-xs text-text-secondary mt-2">
            Số dư: {(currentPlayer.balance - selectedAmount).toLocaleString()} xu
          </p>
        </motion.div>
      )}

      {/* Chips */}
      <div className="space-y-3">
        <p className="text-sm font-medium text-text-secondary">Chọn chip</p>
        <div className="grid grid-cols-5 gap-2">
          {chips.map((chip) => (
            <motion.button
              key={chip}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleChipClick(chip)}
              disabled={selectedAmount + chip > currentPlayer.balance}
              className="py-2 px-2 bg-gradient-to-br from-accent-primary to-accent-secondary rounded-lg text-xs font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-glow transition"
            >
              {chip >= 1000000
                ? `${(chip / 1000000).toFixed(1)}M`
                : chip >= 1000
                  ? `${(chip / 1000).toFixed(0)}K`
                  : chip}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Control Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setSelectedAmount(0)}
          className="btn bg-bg-secondary border border-white/10 hover:border-white/20"
        >
          🔄 Reset
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setSelectedAmount(currentPlayer.balance)}
          className="btn btn-primary"
        >
          All In
        </motion.button>
      </div>
    </div>
  )
}
