/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Diamond, 
  Club, 
  Spade, 
  RotateCcw, 
  Trophy, 
  User, 
  Cpu,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

// --- Types & Constants ---

type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

const SUIT_ICONS = {
  hearts: <Heart className="w-full h-full text-[#d64933] fill-[#d64933]" />,
  diamonds: <Diamond className="w-full h-full text-[#d64933] fill-[#d64933]" />,
  clubs: <Club className="w-full h-full text-[#433a3a] fill-[#433a3a]" />,
  spades: <Spade className="w-full h-full text-[#433a3a] fill-[#433a3a]" />,
};

const SUIT_COLORS = {
  hearts: 'text-[#d64933]',
  diamonds: 'text-[#d64933]',
  clubs: 'text-[#433a3a]',
  spades: 'text-[#433a3a]',
};

// --- Helpers ---

const createDeck = (): Card[] => {
  const deck: Card[] = [];
  SUITS.forEach((suit) => {
    RANKS.forEach((rank) => {
      deck.push({ id: `${suit}-${rank}`, suit, rank });
    });
  });
  return deck;
};

const shuffle = (deck: Card[]): Card[] => {
  const newDeck = [...deck];
  for (let i = newDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
  }
  return newDeck;
};

// --- Components ---

interface CardViewProps {
  card?: Card;
  isFaceDown?: boolean;
  onClick?: () => void;
  isPlayable?: boolean;
  className?: string;
}

const CardView: React.FC<CardViewProps> = ({ 
  card, 
  isFaceDown = false, 
  onClick, 
  isPlayable = false,
  className = "" 
}) => {
  return (
    <motion.div
      layout
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      whileHover={isPlayable ? { y: -12, scale: 1.05, rotate: 1 } : {}}
      onClick={isPlayable ? onClick : undefined}
      className={`relative w-16 h-24 sm:w-24 sm:h-36 rounded-xl border-2 shadow-lg cursor-pointer flex flex-col items-center justify-center bg-[#fdf6e3] transition-all duration-300 ${
        isPlayable ? 'border-amber-400 ring-4 ring-amber-100 -translate-y-2' : 'border-[#d3c6aa]/50'
      } ${className}`}
    >
      {isFaceDown ? (
        <div className="w-full h-full bg-[#5d737e] rounded-lg flex items-center justify-center border-4 border-[#fdf6e3]">
          <div className="w-4/5 h-4/5 border-2 border-white/20 rounded-md flex items-center justify-center overflow-hidden">
             <div className="text-[#fdf6e3] font-serif italic text-xl opacity-40 rotate-[-45deg] whitespace-nowrap">GHIBLI</div>
          </div>
        </div>
      ) : card ? (
        <>
          <div className={`absolute top-1 left-1 sm:top-2 sm:left-2 font-serif font-black ${SUIT_COLORS[card.suit]}`}>
            <span className="text-sm sm:text-2xl">{card.rank}</span>
          </div>
          <div className="w-12 h-12 sm:w-20 sm:h-20 opacity-90 flex items-center justify-center drop-shadow-sm">
            {SUIT_ICONS[card.suit]}
          </div>
          <div className={`absolute bottom-1 right-1 sm:bottom-2 sm:right-2 font-serif font-black rotate-180 ${SUIT_COLORS[card.suit]}`}>
            <span className="text-sm sm:text-2xl">{card.rank}</span>
          </div>
        </>
      ) : null}
    </motion.div>
  );
};

export default function App() {
  const [deck, setDeck] = useState<Card[]>([]);
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [aiHand, setAiHand] = useState<Card[]>([]);
  const [discardPile, setDiscardPile] = useState<Card[]>([]);
  const [turn, setTurn] = useState<'player' | 'ai'>('player');
  const [wildSuit, setWildSuit] = useState<Suit | null>(null);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [gameState, setGameState] = useState<'home' | 'playing' | 'player_won' | 'ai_won' | 'suit_picking'>('home');
  const [message, setMessage] = useState<string>("欢迎来到疯狂 8 点！");

  // --- Game Initialization ---

  const initGame = useCallback(() => {
    const fullDeck = shuffle(createDeck());
    const pHand = fullDeck.splice(0, 8);
    const aHand = fullDeck.splice(0, 8);
    
    // Ensure the first discard is not an 8 for simplicity
    let firstDiscardIndex = 0;
    while (fullDeck[firstDiscardIndex].rank === '8') {
      firstDiscardIndex++;
    }
    const firstDiscard = fullDeck.splice(firstDiscardIndex, 1)[0];

    setDeck(fullDeck);
    setPlayerHand(pHand);
    setAiHand(aHand);
    setDiscardPile([firstDiscard]);
    setTurn('player');
    setWildSuit(null);
    setGameState('playing');
    setMessage("你的回合，请出牌或摸牌。");
  }, []);

  // Initial load - don't auto-start, just let the home screen show
  useEffect(() => {
    // We can pre-shuffle or just wait for the button click
  }, []);

  // --- Logic Helpers ---

  const topCard = discardPile[discardPile.length - 1];

  const isCardPlayable = (card: Card) => {
    if (card.rank === '8') return true;
    if (wildSuit) {
      return card.suit === wildSuit;
    }
    return card.suit === topCard.suit || card.rank === topCard.rank;
  };

  const checkWin = (hand: Card[], player: 'player' | 'ai') => {
    if (hand.length === 0) {
      setGameState(player === 'player' ? 'player_won' : 'ai_won');
      if (player === 'player') {
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
      return true;
    }
    return false;
  };

  // --- Actions ---

  const playCard = (card: Card, isPlayer: boolean) => {
    if (gameState !== 'playing' && gameState !== 'suit_picking') return;

    const newHand = isPlayer 
      ? playerHand.filter(c => c.id !== card.id)
      : aiHand.filter(c => c.id !== card.id);

    if (isPlayer) setPlayerHand(newHand);
    else setAiHand(newHand);

    setDiscardPile(prev => [...prev, card]);
    setWildSuit(null); // Reset wild suit on every play

    if (checkWin(newHand, isPlayer ? 'player' : 'ai')) return;

    if (card.rank === '8') {
      if (isPlayer) {
        setGameState('suit_picking');
        setMessage("打出了 8！请选择一个新的花色。");
      } else {
        // AI picks a suit (most common in hand)
        const counts = newHand.reduce((acc, c) => {
          acc[c.suit] = (acc[c.suit] || 0) + 1;
          return acc;
        }, {} as Record<Suit, number>);
        const bestSuit = (Object.keys(counts) as Suit[]).sort((a, b) => counts[b] - counts[a])[0] || 'hearts';
        setWildSuit(bestSuit);
        setMessage(`AI 打出了 8，并将花色改为 ${bestSuit === 'hearts' ? '红心' : bestSuit === 'diamonds' ? '方块' : bestSuit === 'clubs' ? '梅花' : '黑桃'}。`);
        setTurn('player');
      }
    } else {
      setTurn(isPlayer ? 'ai' : 'player');
      setMessage(isPlayer ? "AI 正在思考..." : "你的回合。");
    }
  };

  const drawCard = (isPlayer: boolean) => {
    if (deck.length === 0) {
      setMessage("摸牌堆已空，跳过回合。");
      setTurn(isPlayer ? 'ai' : 'player');
      return;
    }

    const newDeck = [...deck];
    const card = newDeck.pop()!;
    setDeck(newDeck);

    if (isPlayer) {
      setPlayerHand(prev => [...prev, card]);
      // After drawing, if still can't play, it's AI's turn? 
      // Traditional rules: if you draw and can play, you can play. 
      // But for simplicity: draw once and end turn if not playable.
      if (!isCardPlayable(card)) {
        setTurn('ai');
        setMessage("你摸了一张牌，但无法出牌。AI 回合。");
      } else {
        setMessage("你摸了一张牌，现在可以出牌了。");
      }
    } else {
      setAiHand(prev => [...prev, card]);
      if (!isCardPlayable(card)) {
        setTurn('player');
        setMessage("AI 摸了一张牌，但无法出牌。你的回合。");
      } else {
        // AI plays it immediately if it can
        playCard(card, false);
      }
    }
  };

  // --- AI Turn ---

  useEffect(() => {
    if (turn === 'ai' && gameState === 'playing') {
      const timer = setTimeout(() => {
        const playableCards = aiHand.filter(isCardPlayable);
        if (playableCards.length > 0) {
          let cardToPlay: Card;

          if (difficulty === 'easy') {
            // Randomly pick any playable card
            cardToPlay = playableCards[Math.floor(Math.random() * playableCards.length)];
          } else if (difficulty === 'medium') {
            // Prefer non-8 cards
            const nonEight = playableCards.find(c => c.rank !== '8');
            cardToPlay = nonEight || playableCards[0];
          } else {
            // Hard: Strategic choice
            // 1. If we have non-8 cards, pick the one whose suit we have the most of
            const nonEights = playableCards.filter(c => c.rank !== '8');
            if (nonEights.length > 0) {
              const suitCounts = aiHand.reduce((acc, c) => {
                acc[c.suit] = (acc[c.suit] || 0) + 1;
                return acc;
              }, {} as Record<Suit, number>);
              
              cardToPlay = nonEights.sort((a, b) => suitCounts[b.suit] - suitCounts[a.suit])[0];
            } else {
              // Only 8s left
              cardToPlay = playableCards[0];
            }
          }

          playCard(cardToPlay, false);
        } else {
          drawCard(false);
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [turn, aiHand, gameState, difficulty]);

  // --- Render Helpers ---

  const renderHome = () => (
    <div className="fixed inset-0 bg-[#7c9a7d] flex flex-col items-center justify-center z-[60] p-6 overflow-hidden">
      {/* Decorative Cards in background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10">
        <div className="absolute top-10 left-10 rotate-[-15deg]">
          <CardView card={{ id: 'h-a', suit: 'hearts', rank: 'A' }} />
        </div>
        <div className="absolute bottom-20 right-10 rotate-[20deg]">
          <CardView card={{ id: 's-8', suit: 'spades', rank: '8' }} />
        </div>
        <div className="absolute top-1/2 left-1/4 rotate-[5deg]">
          <CardView card={{ id: 'd-k', suit: 'diamonds', rank: 'K' }} />
        </div>
      </div>

      <motion.div 
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-10 flex flex-col items-center text-center max-w-2xl"
      >
        <motion.div
          animate={{ rotate: [0, -5, 5, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
          className="mb-8"
        >
          <div className="relative w-32 h-48 sm:w-40 sm:h-60">
            <div className="absolute inset-0 bg-[#fdf6e3] rounded-2xl border-4 border-[#5d737e] shadow-2xl flex items-center justify-center rotate-[-10deg]">
               <Spade className="w-20 h-20 text-[#433a3a] fill-[#433a3a]" />
            </div>
            <div className="absolute inset-0 bg-[#fdf6e3] rounded-2xl border-4 border-[#d64933] shadow-2xl flex items-center justify-center rotate-[10deg] translate-x-4">
               <span className="text-6xl font-serif font-black text-[#d64933]">8</span>
            </div>
          </div>
        </motion.div>

        <h1 className="text-5xl sm:text-7xl font-serif font-black text-[#fdf6e3] mb-4 tracking-tight drop-shadow-md">
          Feng 疯狂 8 点
        </h1>
        <p className="text-[#fdf6e3] text-lg sm:text-xl mb-8 max-w-md opacity-90 font-serif italic">
          经典的纸牌对战游戏。匹配花色或点数，利用万能的 8 点反败为胜！
        </p>

        <div className="flex flex-col items-center gap-6 mb-12 w-full max-w-sm">
          <div className="flex flex-col gap-2 w-full">
            <span className="text-[#fdf6e3]/70 text-[10px] font-bold uppercase tracking-[0.2em]">选择难度</span>
            <div className="grid grid-cols-3 gap-2 p-1 bg-black/10 rounded-xl border border-white/5">
              {(['easy', 'medium', 'hard'] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${
                    difficulty === d 
                      ? 'bg-[#fdf6e3] text-[#433a3a] shadow-sm' 
                      : 'text-[#fdf6e3]/60 hover:text-[#fdf6e3] hover:bg-white/5'
                  }`}
                >
                  {d === 'easy' ? '初级' : d === 'medium' ? '中级' : '高级'}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={initGame}
            className="w-full py-5 bg-[#fdf6e3] text-[#433a3a] rounded-2xl font-black text-2xl hover:bg-white shadow-2xl shadow-black/10 transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 border-b-4 border-[#d3c6aa]"
          >
            开始游戏
            <ChevronRight className="w-8 h-8" />
          </button>
        </div>

        <div className="mt-12 grid grid-cols-3 gap-8 text-[#fdf6e3]/70 text-xs font-bold uppercase tracking-widest">
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full border border-[#fdf6e3]/30 flex items-center justify-center">1</div>
            <span>发 8 张牌</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full border border-[#fdf6e3]/30 flex items-center justify-center">2</div>
            <span>匹配花色</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full border border-[#fdf6e3]/30 flex items-center justify-center">3</div>
            <span>8 是万能</span>
          </div>
        </div>
      </motion.div>
    </div>
  );

  const renderSuitPicker = () => (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center"
      >
        <h2 className="text-2xl font-bold mb-6 text-slate-800">选择新花色</h2>
        <div className="grid grid-cols-2 gap-4">
          {SUITS.map(suit => (
            <button
              key={suit}
              onClick={() => {
                setWildSuit(suit);
                setGameState('playing');
                setTurn('ai');
                setMessage(`你将花色改为了 ${suit === 'hearts' ? '红心' : suit === 'diamonds' ? '方块' : suit === 'clubs' ? '梅花' : '黑桃'}。AI 回合。`);
              }}
              className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
            >
              <div className="w-12 h-12 mb-2 group-hover:scale-110 transition-transform">
                {SUIT_ICONS[suit]}
              </div>
              <span className="capitalize font-medium text-slate-600">
                {suit === 'hearts' ? '红心' : suit === 'diamonds' ? '方块' : suit === 'clubs' ? '梅花' : '黑桃'}
              </span>
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );

  const renderGameOver = () => (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white rounded-3xl p-10 max-w-md w-full shadow-2xl text-center border-t-8 border-indigo-500"
      >
        <div className="mb-6 flex justify-center">
          {gameState === 'player_won' ? (
            <div className="bg-yellow-100 p-6 rounded-full">
              <Trophy className="w-16 h-16 text-yellow-500" />
            </div>
          ) : (
            <div className="bg-slate-100 p-6 rounded-full">
              <AlertCircle className="w-16 h-16 text-slate-500" />
            </div>
          )}
        </div>
        <h2 className="text-4xl font-black mb-2 text-slate-900">
          {gameState === 'player_won' ? "你赢了！" : "AI 赢了！"}
        </h2>
        <p className="text-slate-500 mb-8 text-lg">
          {gameState === 'player_won' ? "太棒了，你清空了所有手牌！" : "别灰心，下次一定能赢。"}
        </p>
        <button
          onClick={initGame}
          className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-6 h-6" />
          再来一局
        </button>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#7c9a7d] text-[#433a3a] font-serif selection:bg-amber-200 overflow-hidden flex flex-col">
      {/* Header */}
      <header className="p-4 flex items-center justify-between bg-[#fdf6e3]/80 backdrop-blur-md border-b border-[#d3c6aa]">
        <div className="flex items-center gap-3">
          <div className="bg-[#5d737e] p-2 rounded-lg shadow-inner">
            <RotateCcw className="w-5 h-5 text-[#fdf6e3]" />
          </div>
          <h1 className="text-xl font-black tracking-tight text-[#433a3a]">FENG 疯狂 8 点</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-[#fdf6e3] px-3 py-1.5 rounded-full border border-[#d3c6aa] shadow-sm">
            <User className="w-4 h-4 text-[#d64933]" />
            <span className="text-sm font-bold">{playerHand.length}</span>
          </div>
          <div className="flex items-center gap-2 bg-[#fdf6e3] px-3 py-1.5 rounded-full border border-[#d3c6aa] shadow-sm">
            <Cpu className="w-4 h-4 text-[#5d737e]" />
            <span className="text-sm font-bold">{aiHand.length}</span>
          </div>
          <button 
            onClick={initGame}
            className="p-2 hover:bg-black/5 rounded-full transition-colors text-[#433a3a]"
            title="重置游戏"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Game Board */}
      <main className="flex-1 relative flex flex-col items-center justify-between p-4 sm:p-8 max-w-6xl mx-auto w-full">
        
        {/* AI Hand */}
        <div className="w-full flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-[#fdf6e3]/80 text-xs font-bold uppercase tracking-widest mb-2">
            <Cpu className="w-3 h-3" />
            AI 的手牌
          </div>
          <div className="flex flex-wrap justify-center -space-x-8 sm:-space-x-12">
            {aiHand.map((card, idx) => (
              <CardView key={card.id} isFaceDown className="z-0" />
            ))}
          </div>
        </div>

        {/* Center Area (Deck & Discard) */}
        <div className="flex items-center gap-8 sm:gap-16 my-8">
          {/* Draw Pile */}
          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              {deck.length > 0 ? (
                <>
                  {/* Stack effect */}
                  <div className="absolute top-1 left-1 w-16 h-24 sm:w-24 sm:h-36 bg-[#5d737e] rounded-xl border-2 border-white/20 translate-x-1 translate-y-1" />
                  <CardView 
                    isFaceDown 
                    isPlayable={turn === 'player' && gameState === 'playing'}
                    onClick={() => drawCard(true)}
                  />
                </>
              ) : (
                <div className="w-16 h-24 sm:w-24 sm:h-36 rounded-xl border-2 border-dashed border-[#fdf6e3]/20 flex items-center justify-center text-[#fdf6e3]/20 font-bold text-xs text-center p-2">
                  摸牌堆已空
                </div>
              )}
            </div>
            <span className="text-[10px] font-bold text-[#fdf6e3]/60 uppercase tracking-widest">摸牌堆 ({deck.length})</span>
          </div>

          {/* Discard Pile */}
          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              <AnimatePresence mode="popLayout">
                <CardView 
                  key={topCard?.id} 
                  card={topCard} 
                  className="shadow-2xl shadow-black/20"
                />
              </AnimatePresence>
              {wildSuit && (
                <motion.div 
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute -top-4 -right-4 bg-[#fdf6e3] p-2 rounded-full shadow-lg border-2 border-amber-500 z-10"
                >
                  <div className="w-6 h-6 sm:w-8 sm:h-8">
                    {SUIT_ICONS[wildSuit]}
                  </div>
                </motion.div>
              )}
            </div>
            <span className="text-[10px] font-bold text-[#fdf6e3]/60 uppercase tracking-widest">弃牌堆</span>
          </div>
        </div>

        {/* Player Hand */}
        <div className="w-full flex flex-col items-center gap-4">
          <div className="bg-[#fdf6e3]/90 backdrop-blur-md px-6 py-3 rounded-2xl border border-[#d3c6aa] flex items-center gap-4 max-w-md w-full shadow-lg">
            <div className={`w-3 h-3 rounded-full animate-pulse ${turn === 'player' ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'bg-[#5d737e]'}`} />
            <p className="text-sm font-medium text-[#433a3a] flex-1">{message}</p>
            {turn === 'player' && (
              <ChevronRight className="w-4 h-4 text-[#433a3a]/30" />
            )}
          </div>

          <div className="flex flex-wrap justify-center -space-x-6 sm:-space-x-10 p-4">
            {playerHand.map((card) => (
              <CardView 
                key={card.id} 
                card={card} 
                isPlayable={turn === 'player' && gameState === 'playing' && isCardPlayable(card)}
                onClick={() => playCard(card, true)}
                className="hover:z-20 transition-all"
              />
            ))}
          </div>
          <div className="flex items-center gap-2 text-[#fdf6e3]/80 text-xs font-bold uppercase tracking-widest">
            <User className="w-3 h-3" />
            你的手牌
          </div>
        </div>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {gameState === 'home' && renderHome()}
        {gameState === 'suit_picking' && renderSuitPicker()}
        {(gameState === 'player_won' || gameState === 'ai_won') && renderGameOver()}
      </AnimatePresence>

      {/* Background Decoration */}
      <div className="fixed inset-0 pointer-events-none opacity-30 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-amber-200 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#5d737e] blur-[120px] rounded-full" />
      </div>
    </div>
  );
}
