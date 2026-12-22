"use client";

import { useEffect, useState } from "react";
import {
  MessageSquareHeart,
  Music,
  Pause,
  Play,
  RotateCcw,
  VolumeX,
  X,
} from "lucide-react";

interface MusicPlayerButtonProps {
  playing: boolean;
  title?: string;
  hasMusic: boolean;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  isPreview?: boolean;
  showQuickWish?: boolean;
  onToggle: () => void;
}

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function MusicPlayerButton({
  playing,
  title,
  hasMusic,
  audioRef,
  isPreview = false,
  showQuickWish = true,
  onToggle,
}: MusicPlayerButtonProps) {
  const [expanded, setExpanded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const syncTime = () => {
      setCurrentTime(audio.currentTime || 0);
      setDuration(audio.duration || 0);
    };

    audio.addEventListener("timeupdate", syncTime);
    audio.addEventListener("loadedmetadata", syncTime);
    return () => {
      audio.removeEventListener("timeupdate", syncTime);
      audio.removeEventListener("loadedmetadata", syncTime);
    };
  }, [audioRef, hasMusic]);

  function handleSeek(val: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = val;
    setCurrentTime(val);
  }

  function handleScrollToWish() {
    const target =
      document.getElementById("section-guestbook") ||
      document.getElementById("section-rsvp");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div
      className={`${
        isPreview
          ? "sticky bottom-4 float-right mr-4 mb-4"
          : "fixed bottom-5 right-5"
      } z-30 flex flex-col items-end gap-2.5`}
    >
      {/* Expandable Mini Music Player Popover */}
      {hasMusic && expanded && (
        <div
          className="w-64 rounded-2xl border bg-white/95 backdrop-blur-md p-3.5 shadow-2xl text-zinc-800"
          style={{ borderColor: "var(--w-accent)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: "var(--w-bg)",
                  color: "var(--w-primary)",
                }}
              >
                <Music className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-zinc-400">
                  Nhạc nền
                </p>
                <p className="text-xs font-semibold truncate">
                  {title || "Wedding Melody"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="p-1 rounded-full text-zinc-400 hover:bg-zinc-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Scrubber */}
          <div className="mt-3 space-y-1">
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={Math.min(currentTime, duration || 100)}
              onChange={(e) => handleSeek(Number(e.target.value))}
              className="w-full h-1.5 rounded-full cursor-pointer accent-rose-600"
            />
            <div className="flex justify-between text-[10px] font-mono text-zinc-400">
              <span>{formatSec(currentTime)}</span>
              <span>{formatSec(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="mt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => handleSeek(0)}
              title="Phát lại từ đầu"
              className="p-1.5 rounded-full text-zinc-500 hover:bg-zinc-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggle}
              className="w-9 h-9 rounded-full text-white flex items-center justify-center shadow-sm cursor-pointer"
              style={{ backgroundColor: "var(--w-primary)" }}
            >
              {playing ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* Quick-Wish Floating Pill Button */}
      {showQuickWish && (
        <button
          type="button"
          onClick={handleScrollToWish}
          className="inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border px-3.5 py-2 text-xs font-semibold shadow-lg transition hover:scale-105 active:scale-95 cursor-pointer"
          style={{
            borderColor: "var(--w-accent)",
            color: "var(--w-primary)",
          }}
        >
          <MessageSquareHeart className="w-4 h-4" />
          <span>Gửi lời chúc 💌</span>
        </button>
      )}

      {/* Floating Crimson Equalizer FAB */}
      {hasMusic && (
        <button
          type="button"
          onClick={() => {
            if (!playing) {
              onToggle();
              setExpanded(true);
            } else {
              setExpanded((prev) => !prev);
            }
          }}
          aria-label="Trình phát nhạc"
          title={title ? `Nhạc nền: ${title}` : "Trình phát nhạc"}
          className="w-11 h-11 rounded-full flex items-center justify-center shadow-xl border-2 text-white transition hover:scale-105 active:scale-95 cursor-pointer"
          style={{
            backgroundColor: "var(--w-primary)",
            borderColor: "rgba(255,255,255,0.65)",
          }}
        >
          {playing ? (
            <div className="flex items-end gap-[3px] h-4">
              <span className="w-[3px] h-full rounded-full bg-white animate-eq-1" />
              <span className="w-[3px] h-full rounded-full bg-white animate-eq-2" />
              <span className="w-[3px] h-full rounded-full bg-white animate-eq-3" />
              <span className="w-[3px] h-full rounded-full bg-white animate-eq-4" />
            </div>
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </button>
      )}
    </div>
  );
}
