import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { TRACKS } from './constants';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div className="min-h-screen bg-black text-cyan-400 font-mono flex flex-col items-center justify-between overflow-hidden scanlines noise-bg tear">
      {/* Header */}
      <header className="w-full p-6 flex justify-between items-end max-w-4xl mx-auto border-b-4 border-fuchsia-600 bg-black/80 z-10">
        <div>
          <h1 className="text-5xl font-bold tracking-tighter text-cyan-400 glitch" data-text="SYS.OP // SNAKE_PROTOCOL">
            SYS.OP // SNAKE_PROTOCOL
          </h1>
          <p className="text-fuchsia-500 text-2xl mt-2 animate-pulse">STATUS: ONLINE // AWAITING_INPUT</p>
        </div>
        <div className="text-5xl font-mono text-fuchsia-500 glitch" data-text={`DATA_YIELD: ${score.toString().padStart(4, '0')}`}>
          DATA_YIELD: {score.toString().padStart(4, '0')}
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-1 flex items-center justify-center w-full p-4 z-10">
        <div className="relative p-2 bg-black border-4 border-cyan-500 shadow-[0_0_20px_#0ff,inset_0_0_20px_#f0f]">
          <SnakeGame onScoreChange={setScore} />
        </div>
      </main>

      {/* Music Player Footer */}
      <footer className="w-full bg-black border-t-4 border-cyan-500 p-4 pb-8 sm:pb-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          <MusicPlayer tracks={TRACKS} />
        </div>
      </footer>
    </div>
  );
}
