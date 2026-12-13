import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

interface Props {
  videoId: string;
  title: string;
  artist: string;
}

// 유튜브 정책상 영상을 숨기고 소리만 따로 재생할 수는 없다.
// 그래서 영상은 본문에 그대로 두고, 읽다가 영상이 화면 밖으로 나가면
// 오른쪽 아래의 작은 컨트롤로 재생·일시정지만 할 수 있게 한다.

interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (el: HTMLElement, options: unknown) => YTPlayer;
      PlayerState: { ENDED: 0; PLAYING: 1; PAUSED: 2 };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<void> | null = null;

function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(script);
  });
  return apiPromise;
}

const frame: CSSProperties = {
  position: "relative",
  aspectRatio: "16 / 9",
  borderRadius: "12px",
  overflow: "hidden",
  background: "#000",
};

const poster: CSSProperties = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  padding: 0,
  border: 0,
  cursor: "pointer",
  background: "#000",
};

const circle: CSSProperties = {
  display: "grid",
  placeItems: "center",
  borderRadius: "999px",
  background: "var(--color-fg)",
  color: "var(--color-bg)",
  flexShrink: 0,
};

const dock: CSSProperties = {
  position: "fixed",
  right: "max(1rem, env(safe-area-inset-right))",
  bottom: "max(1rem, env(safe-area-inset-bottom))",
  zIndex: 40,
  display: "flex",
  alignItems: "center",
  gap: "0.6rem",
  padding: "0.4rem 0.5rem 0.4rem 0.4rem",
  border: "1px solid var(--color-border)",
  borderRadius: "999px",
  background: "var(--color-bg)",
  color: "var(--color-fg)",
  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.08)",
};

const iconButton: CSSProperties = {
  ...circle,
  width: "2.25rem",
  height: "2.25rem",
  border: 0,
  cursor: "pointer",
  fontSize: "0.75rem",
};

const ghostButton: CSSProperties = {
  border: 0,
  background: "transparent",
  color: "var(--color-muted)",
  cursor: "pointer",
  padding: "0.25rem 0.4rem",
  fontSize: "0.85rem",
};

export default function YouTubeMiniPlayer({ videoId, title, artist }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 누르기 전에는 썸네일만 보여주고, 누른 뒤에야 유튜브를 불러온다
  async function start() {
    setStarted(true);
    await loadYouTubeApi();
    const YT = window.YT;
    if (!YT || !mountRef.current) return;
    playerRef.current = new YT.Player(mountRef.current, {
      host: "https://www.youtube-nocookie.com",
      videoId,
      width: "100%",
      height: "100%",
      playerVars: { autoplay: 1, playsinline: 1, rel: 0, loop: 1, playlist: videoId },
      events: {
        onStateChange: (event: { data: number }) => {
          if (event.data === YT.PlayerState.PLAYING) setPlaying(true);
          if (event.data === YT.PlayerState.PAUSED) setPlaying(false);
          // loop 설정이 듣지 않는 경우를 대비해 끝나면 처음부터 다시 재생한다
          if (event.data === YT.PlayerState.ENDED) {
            playerRef.current?.seekTo(0, true);
            playerRef.current?.playVideo();
          }
        },
      },
    });
  }

  function toggle() {
    if (playing) playerRef.current?.pauseVideo();
    else playerRef.current?.playVideo();
  }

  return (
    <figure style={{ margin: "1.5rem 0" }}>
      <div ref={wrapRef} style={frame}>
        {started ? (
          <div style={{ position: "absolute", inset: 0 }}>
            <div ref={mountRef} />
          </div>
        ) : (
          <button
            type="button"
            style={poster}
            onClick={start}
            aria-label={`배경음 재생: ${artist} - ${title}`}
          >
            <img
              src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.85, margin: 0 }}
            />
            <span
              style={{
                ...circle,
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: "3.5rem",
                height: "3.5rem",
                fontSize: "1.1rem",
              }}
              aria-hidden="true"
            >
              ▶
            </span>
          </button>
        )}
      </div>
      <figcaption style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--color-muted)" }}>
        🎧 {artist} — {title}
      </figcaption>

      {started && !inView && (
        <div style={dock}>
          <button
            type="button"
            style={iconButton}
            onClick={toggle}
            aria-label={playing ? "배경음 일시정지" : "배경음 재생"}
          >
            {playing ? "❚❚" : "▶"}
          </button>
          <span style={{ display: "grid", lineHeight: 1.3, paddingRight: "0.25rem" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>{title}</span>
            <span style={{ fontSize: "0.75rem", color: "var(--color-muted)" }}>{artist}</span>
          </span>
          <button
            type="button"
            style={ghostButton}
            onClick={() => wrapRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
            aria-label="영상으로 이동"
          >
            ↑
          </button>
        </div>
      )}
    </figure>
  );
}
