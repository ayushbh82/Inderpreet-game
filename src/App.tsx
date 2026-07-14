/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/GameEngine';
import { SoundEngine } from './game/SoundEngine';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './game/constants';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => parseInt(localStorage.getItem('bestScore') || '0'));
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameOver'>('start');
  const engineRef = useRef<GameEngine | null>(null);
  const soundEngineRef = useRef(new SoundEngine());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    engineRef.current = new GameEngine(
      canvas,
      soundEngineRef.current,
      (newScore) => setScore(newScore),
      (finalScore) => {
        setGameState('gameOver');
        if (finalScore > bestScore) {
          setBestScore(finalScore);
          localStorage.setItem('bestScore', finalScore.toString());
        }
      }
    );

    const loop = () => {
      engineRef.current?.update();
      engineRef.current?.draw();
      requestAnimationFrame(loop);
    };
    const animId = requestAnimationFrame(loop);

    const handleInput = () => engineRef.current?.jump();
    window.addEventListener('keydown', (e) => { if (e.code === 'Space') handleInput(); });
    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); handleInput(); });
    canvas.addEventListener('mousedown', handleInput);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleInput as any);
      canvas.removeEventListener('touchstart', handleInput as any);
      canvas.removeEventListener('mousedown', handleInput);
    };
  }, [bestScore]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-sky-500 overflow-hidden touch-none">
      <canvas 
        ref={canvasRef} 
        width={CANVAS_WIDTH} 
        height={CANVAS_HEIGHT} 
        className="border-8 border-gray-800 bg-sky-400 max-h-[90vh] aspect-[9/16] touch-none shadow-2xl"
      />
      {gameState === 'start' && (
        <div className="absolute p-8 bg-white/95 border-8 border-yellow-400 rounded-3xl text-center shadow-2xl">
          <h1 className="text-6xl font-black text-blue-600 mb-4 tracking-tighter">INDERPREET BANDARIA</h1>
          <button className="bg-red-500 text-white font-black text-2xl py-4 px-12 rounded-full border-b-8 border-red-800 active:translate-y-2 active:border-b-0" onClick={() => setGameState('playing')}>Play Game</button>
        </div>
      )}
      {gameState === 'gameOver' && (
        <div className="absolute p-8 bg-white/95 border-8 border-yellow-400 rounded-3xl text-center shadow-2xl">
          <h1 className="text-5xl font-black text-blue-600 mb-2">Game Over</h1>
          <p className="text-2xl font-bold text-gray-800 mb-4">Score: {score} | Best: {bestScore}</p>
          <button className="bg-red-500 text-white font-black text-2xl py-4 px-12 rounded-full border-b-8 border-red-800 active:translate-y-2 active:border-b-0" onClick={() => { setGameState('playing'); engineRef.current?.reset(); }}>Restart</button>
        </div>
      )}
      <div className="absolute top-4 left-4 bg-white/90 border-4 border-blue-500 px-6 py-2 rounded-2xl shadow-lg text-blue-500 text-2xl font-black uppercase">Score: {score}</div>
      <button 
        className="absolute top-4 right-4 text-white bg-blue-500 px-6 py-2 rounded-2xl font-black shadow-lg"
        onClick={() => setGameState(gameState === 'playing' ? 'start' : 'playing')}
      >
        {gameState === 'playing' ? 'Pause' : 'Resume'}
      </button>
    </div>
  );
}

