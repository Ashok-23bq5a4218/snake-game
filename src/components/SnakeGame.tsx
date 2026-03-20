import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, RotateCcw } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const BASE_SPEED = 80;

type Point = { x: number; y: number };

export default function SnakeGame({ onScoreChange }: { onScoreChange: (score: number) => void }) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [score, setScore] = useState(0);
  
  const directionRef = useRef(direction);
  const lastMoveTimeRef = useRef(0);
  const requestRef = useRef<number>();

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    onScoreChange(0);
    setGameOver(false);
    setFood(generateFood(INITIAL_SNAKE));
    setIsStarted(true);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (!isStarted && e.key === ' ') {
      resetGame();
      return;
    }

    if (gameOver && e.key === ' ') {
      resetGame();
      return;
    }

    const currentDir = directionRef.current;
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (currentDir.y !== 1) setDirection({ x: 0, y: -1 });
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (currentDir.y !== -1) setDirection({ x: 0, y: 1 });
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (currentDir.x !== 1) setDirection({ x: -1, y: 0 });
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (currentDir.x !== -1) setDirection({ x: 1, y: 0 });
        break;
    }
  }, [isStarted, gameOver, generateFood, onScoreChange]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const gameLoop = useCallback((time: number) => {
    if (!isStarted || gameOver) return;

    const currentSpeed = Math.max(40, BASE_SPEED - Math.floor(score / 10) * 5);

    if (time - lastMoveTimeRef.current >= currentSpeed) {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          const newScore = score + 10;
          setScore(newScore);
          onScoreChange(newScore);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
      lastMoveTimeRef.current = time;
    }

    requestRef.current = requestAnimationFrame(gameLoop);
  }, [isStarted, gameOver, direction, food, score, generateFood, onScoreChange]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [gameLoop]);

  return (
    <div className="relative bg-black border-2 border-fuchsia-600 overflow-hidden" style={{ width: 400, height: 400 }}>
      {/* Grid Background */}
      <div 
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: 'linear-gradient(#0ff 1px, transparent 1px), linear-gradient(90deg, #0ff 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      />

      {/* Food */}
      <div
        className="absolute bg-fuchsia-500 shadow-[0_0_15px_#f0f] animate-pulse"
        style={{
          width: 20,
          height: 20,
          left: food.x * 20,
          top: food.y * 20,
        }}
      />

      {/* Snake */}
      {snake.map((segment, index) => {
        const isHead = index === 0;
        return (
          <div
            key={`${segment.x}-${segment.y}-${index}`}
            className={`absolute ${isHead ? 'bg-white z-10' : 'bg-cyan-400'}`}
            style={{
              width: 20,
              height: 20,
              left: segment.x * 20,
              top: segment.y * 20,
              opacity: isHead ? 1 : Math.max(0.4, 1 - index * 0.05),
              boxShadow: isHead 
                ? '0 0 20px 5px rgba(255,255,255,0.8)' 
                : `0 0 10px 2px rgba(34,211,238,0.8)`,
            }}
          />
        );
      })}

      {/* Overlays */}
      {!isStarted && !gameOver && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 border-4 border-cyan-500 m-4">
          <button 
            onClick={resetGame}
            className="group flex items-center gap-2 px-6 py-3 bg-fuchsia-600 hover:bg-cyan-500 text-black font-bold text-2xl tracking-widest transition-none uppercase border-2 border-transparent hover:border-white"
          >
            <Play className="w-6 h-6 fill-current" />
            INITIATE_SEQUENCE
          </button>
          <p className="mt-4 text-cyan-400 text-xl animate-pulse">INPUT: [ARROWS] OR [WASD]</p>
        </div>
      )}

      {gameOver && (
        <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 border-4 border-fuchsia-600 m-4">
          <h2 
            className="text-6xl font-bold text-fuchsia-500 mb-2 glitch tracking-widest"
            data-text="FATAL_EXCEPTION"
          >
            FATAL_EXCEPTION
          </h2>
          <p className="text-cyan-400 text-3xl mb-8">DATA_YIELD: {score}</p>
          <button 
            onClick={resetGame}
            className="group flex items-center gap-2 px-6 py-3 bg-cyan-500 hover:bg-fuchsia-600 text-black font-bold text-2xl tracking-widest transition-none uppercase border-2 border-transparent hover:border-white"
          >
            <RotateCcw className="w-6 h-6" />
            REBOOT_SYSTEM
          </button>
        </div>
      )}
    </div>
  );
}
