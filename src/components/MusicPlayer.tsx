import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';

type Track = {
  id: number;
  title: string;
  artist: string;
  url: string;
  cover: string;
};

export default function MusicPlayer({ tracks }: { tracks: Track[] }) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = tracks[currentTrackIndex];

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(currentTrack.url);
      audioRef.current.volume = volume;
    } else {
      audioRef.current.src = currentTrack.url;
    }

    const audio = audioRef.current;

    const handleTimeUpdate = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const handleEnded = () => {
      handleNext();
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    if (isPlaying) {
      audio.play().catch(e => console.error("Audio play failed:", e));
    }

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => {
          console.error("Audio play failed:", e);
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setIsPlaying(true);
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newProgress = parseFloat(e.target.value);
    setProgress(newProgress);
    if (audioRef.current && audioRef.current.duration) {
      audioRef.current.currentTime = (newProgress / 100) * audioRef.current.duration;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (newVolume > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 bg-black p-4 border-2 border-fuchsia-600 shadow-[0_0_15px_#f0f]">
      {/* Track Info */}
      <div className="flex items-center gap-4 w-full sm:w-1/3">
        <div className="relative w-16 h-16 border-2 border-cyan-400 overflow-hidden flex-shrink-0">
          <img 
            src={currentTrack.cover} 
            alt={currentTrack.title} 
            className={`w-full h-full object-cover filter contrast-150 saturate-200 hue-rotate-90 ${isPlaying ? 'animate-pulse' : 'grayscale'}`}
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-cyan-500/20 mix-blend-overlay"></div>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-cyan-400 font-bold truncate text-2xl uppercase glitch" data-text={currentTrack.title}>{currentTrack.title}</h3>
          <p className="text-fuchsia-500 text-lg truncate uppercase">ID: {currentTrack.artist}</p>
        </div>
      </div>

      {/* Controls & Progress */}
      <div className="flex flex-col items-center gap-2 w-full sm:w-1/3">
        <div className="flex items-center gap-6">
          <button onClick={handlePrev} className="text-cyan-400 hover:text-fuchsia-500 hover:scale-110 transition-none">
            <SkipBack className="w-8 h-8" />
          </button>
          <button 
            onClick={togglePlay} 
            className="flex items-center justify-center text-black bg-cyan-400 hover:bg-fuchsia-500 w-12 h-12 border-2 border-transparent hover:border-white transition-none"
          >
            {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current" />}
          </button>
          <button onClick={handleNext} className="text-cyan-400 hover:text-fuchsia-500 hover:scale-110 transition-none">
            <SkipForward className="w-8 h-8" />
          </button>
        </div>
        
        <div className="w-full flex items-center gap-2">
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={progress || 0} 
            onChange={handleProgressChange}
            className="w-full h-4 bg-gray-900 appearance-none cursor-pointer border border-cyan-500 accent-fuchsia-500"
          />
        </div>
      </div>

      {/* Volume */}
      <div className="hidden sm:flex items-center justify-end gap-2 w-1/3">
        <button onClick={() => setIsMuted(!isMuted)} className="text-cyan-400 hover:text-fuchsia-500">
          {isMuted || volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
        </button>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01"
          value={isMuted ? 0 : volume} 
          onChange={handleVolumeChange}
          className="w-24 h-4 bg-gray-900 appearance-none cursor-pointer border border-cyan-500 accent-fuchsia-500"
        />
      </div>
    </div>
  );
}
