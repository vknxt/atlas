"use client";

import { useRef, useState } from "react";
import { AnimatedHero } from "@/components/ui/animated-hero";
import {
  ArrowUpRight,
  AudioLines,
  FilePenLine,
  Files,
  FolderOpen,
  Play,
  Square,
  LoaderCircle,
} from "lucide-react";
import samples from "./voice-samples.json";
import { atlas } from "./sources";

const icons = [FolderOpen, Files, FilePenLine];
const prompts = [
  { lead: "Pergunte", accent: "por voz." },
  { lead: "Ouça", accent: "a resposta." },
  { lead: "Confira", accent: "o texto." },
] as const;
const clock = (seconds: number) =>
  "0:" + String(Math.floor(seconds)).padStart(2, "0");

export function Voice() {
  const audio = useRef<HTMLAudioElement>(null);
  const [selected, select] = useState(0);
  const [time, setTime] = useState(0);
  const [status, setStatus] = useState<
    "idle" | "loading" | "playing" | "error"
  >("idle");
  const sample = samples[selected];
  const playing = status === "playing";
  const busy = playing || status === "loading";
  const answer = time >= sample.turn;

  // Set the source once, in the user gesture. Reassigning src during render
  // would cancel the play request when the selected example changes.
  function loadTrack(index: number) {
    const player = audio.current!;
    const path = "/voice/" + samples[index].id + ".mp3";
    if (player.getAttribute("src") !== path || player.error) player.src = path;
    return player;
  }

  function play(index: number) {
    const player = audio.current!;
    if (index === selected && busy) {
      player.pause();
      player.currentTime = 0;
      setTime(0);
      setStatus("idle");
      return;
    }
    if (index !== selected) {
      player.pause();
      select(index);
      setTime(0);
    }
    setStatus("loading");
    loadTrack(index)
      .play()
      .catch((error: DOMException) => {
        if (error.name !== "AbortError") setStatus("error");
      });
  }

  return (
    <section className="section voice" id="voice" aria-labelledby="voice-title">
      <div className="wrap split">
        <div className="voice-intro">
          <span className="resource-kicker">
            <AudioLines /> Atlas Voice
          </span>
          <h2 id="voice-title">
            <AnimatedHero phrases={prompts} paused={busy} interval={3600} />
          </h2>
          <p>
            Ouça como o Atlas responde a três perguntas do dia a dia de um
            escritório.
          </p>
          <div
            className="voice-tracks"
            role="group"
            aria-label="Conversas de exemplo"
          >
            {samples.map(({ id, title, duration }, i) => {
              const Icon = icons[i];
              const current = i === selected;
              const playingHere = current && busy;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={current}
                  aria-label={
                    (playingHere ? "Parar áudio de " : "Ouvir ") + title
                  }
                  onClick={() => play(i)}
                >
                  <Icon />
                  <span>{title}</span>
                  <time>{clock(Math.round(duration))}</time>
                  {playingHere ? <Square /> : <Play />}
                </button>
              );
            })}
          </div>
          <a
            className="subaction"
            href={atlas + "/auth"}
            target="_blank"
            rel="noreferrer"
          >
            Experimentar o Voice <ArrowUpRight />
          </a>
        </div>
        <div
          className="voice-player"
          data-playing={playing}
          data-speaker={answer ? "atlas" : "visitante"}
        >
          <div className="voice-sky" aria-hidden="true">
            <div className="voice-orb">
              <AudioLines />
            </div>
          </div>
          <div
            className="voice-dialog"
            key={sample.id}
            aria-live="polite"
            aria-atomic="true"
          >
            <blockquote>“{sample.question}”</blockquote>
            <p>{sample.answer}</p>
          </div>
          <div className="voice-transport">
            <audio
              ref={audio}
              preload="none"
              onPlaying={() => setStatus("playing")}
              onPause={(e) => {
                if (e.currentTarget.paused)
                  setStatus((s) => (s === "playing" ? "idle" : s));
              }}
              onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
              onEnded={() => {
                setStatus("idle");
                setTime(0);
              }}
              onError={() => setStatus("error")}
            />
            <button
              type="button"
              aria-label={busy ? "Parar áudio" : "Ouvir conversa"}
              onClick={() => play(selected)}
            >
              {status === "loading" ? (
                <LoaderCircle />
              ) : playing ? (
                <Square />
              ) : (
                <Play />
              )}
            </button>
            <div className="voice-scrubber">
              <div className="voice-wave" aria-hidden="true">
                {sample.peaks.map((height, i) => (
                  <i
                    key={i}
                    style={{ height: height + "%" }}
                    data-elapsed={
                      time / sample.duration > i / sample.peaks.length
                    }
                  />
                ))}
              </div>
              <input
                type="range"
                min="0"
                max={sample.duration}
                step="0.1"
                value={time}
                aria-label="Posição do áudio"
                aria-valuetext={clock(time)}
                onChange={(e) => {
                  const seconds = Number(e.target.value);
                  const el = loadTrack(selected);
                  if (el.readyState === 0) el.preload = "metadata";
                  el.currentTime = seconds;
                  setTime(seconds);
                }}
              />
            </div>
            <time>
              {clock(time)} / {clock(Math.round(sample.duration))}
            </time>
          </div>
          <small role="status">
            {status === "error"
              ? "Não foi possível tocar o áudio. Tente novamente."
              : "Conversa ilustrativa · Vozes geradas com ElevenLabs"}
          </small>
        </div>
      </div>
    </section>
  );
}
