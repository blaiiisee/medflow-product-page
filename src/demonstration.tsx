import { createRoot } from "react-dom/client";
import { useRef, useState } from "react";
import { Play, ArrowRight, Captions, ChevronDown } from "lucide-react";
import { Header, Footer } from "./Layout";
import "./demonstration.css";

const recording = "/product-demonstration.mp4";
const captions = "/product-demonstration.en.vtt";
const chapters = [
  [0, "Meet the Recruiting Assistant"],
  [35, "Upload the three documents"],
  [80, "Review candidate eligibility"],
  [140, "Set up live suggestions"],
  [189, "Follow the practice interview"],
  [321, "Discuss pay and benefits"],
  [444, "Review the handoff and transcript"],
  [552, "Preview planned workflows"],
] as const;

function clock(seconds: number) {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0")
  );
}

function Transcript({ jump }: { jump: (time: number) => void }) {
  const [query, setQuery] = useState("");
  const [lines, setLines] = useState<{ time: number; text: string }[]>([]);
  const [failed, setFailed] = useState(false);
  // Read the same static cues even if native captions are disabled or the
  // browser postpones loading text tracks until playback begins.
  async function load() {
    if (lines.length) return;
    setFailed(false);
    try {
      const response = await fetch(captions);
      if (!response.ok) throw Error();
      const blocks = (await response.text())
        .trim()
        .split(/\r?\n\r?\n/)
        .slice(1);
      if (!blocks.length) throw Error();
      setLines(
        blocks.map((block) => {
          const [range, ...body] = block.split(/\r?\n/);
          const time = range
            .split(" --> ")[0]
            .split(":")
            .reduce((n, part) => n * 60 + Number(part), 0);
          return { time, text: body.join(" ") };
        }),
      );
    } catch {
      setFailed(true);
    }
  }
  const normalize = (text: string) => text.toLowerCase().replaceAll("’", "'");
  const matches = lines.filter(({ text }) =>
    normalize(text).includes(normalize(query.trim())),
  );
  return (
    <details
      className="transcript"
      onToggle={(event) => {
        if (event.currentTarget.open) void load();
      }}
    >
      <summary>
        <Captions size={21} /> Search the transcript <ChevronDown size={18} />
      </summary>
      {failed ? (
        <p role="alert">
          Transcript unavailable.{" "}
          <button className="watch-link" onClick={load}>
            Retry
          </button>
        </p>
      ) : (
        <>
          <input
            type="search"
            aria-label="Search transcript"
            placeholder="Search the interview or narration"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <small role="status">
            {!lines.length
              ? "Loading transcript…"
              : matches.length +
                (matches.length === 1 ? " passage" : " passages")}
          </small>
          <div className="passages" key={query}>
            {matches.map(({ time, text }) => (
              <button key={time} onClick={() => jump(time)}>
                <span>{clock(time)}</span>
                {text}
              </button>
            ))}
          </div>
        </>
      )}
    </details>
  );
}

function Demonstration() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState(false);
  const [chapter, setChapter] = useState(0);
  const pending = useRef<number | null>(null);
  function seek() {
    const player = video.current!;
    if (pending.current !== null && player.readyState >= 1) {
      player.currentTime = pending.current;
      pending.current = null;
    }
  }
  function play(time: number) {
    const player = video.current!;
    pending.current = time;
    seek();
    setStarted(true);
    player.controls = true;
    player.focus({ preventScroll: true });
    player.scrollIntoView({ block: "nearest" });
    player.play().catch(() => {
      if (player.error) setError(true);
    });
  }
  return (
    <>
      <Header />
      <main id="top" className="demonstration">
        <div className="label">Product demonstration</div>
        <h1>
          See <em>MedFlow</em> in action
        </h1>
        <p>
          Follow a practice interview in the Windows app, from candidate review
          to live suggestions and the post-call handoff.
        </p>
        <div className="recording">
          <video
            ref={video}
            src={recording}
            preload="none"
            playsInline
            controls={started}
            aria-label="MedFlow Recruiting Assistant desktop demonstration"
            onError={() => setError(true)}
            onLoadedMetadata={seek}
            onTimeUpdate={(event) => {
              const now = event.currentTarget.currentTime;
              setChapter(chapters.filter(([start]) => start <= now).length - 1);
            }}
          >
            <track
              kind="captions"
              label="English"
              srcLang="en"
              src={captions}
              default
            />
          </video>
          {!started && !error && (
            <button
              className="cover"
              onClick={() => play(0)}
              aria-label="Play the MedFlow demonstration 10:18"
            >
              <img src="/demonstration-cover.jpg" alt="" />
              <span className="start-video">
                <Play size={30} fill="currentColor" aria-hidden="true" />
              </span>
              <span className="runtime">10:18</span>
            </button>
          )}
        </div>
        {error && (
          <p role="alert">
            The recording couldn’t play here.{" "}
            <a className="watch-link" href={recording}>
              Open the MP4 directly
            </a>
            .
          </p>
        )}
        <div className="guide">
          <small className="recording-note">
            Recorded in the Recruiting Assistant. The live suggestion window is
            enlarged for readability.
          </small>
          <h2>Jump to a chapter</h2>
          <div className="chapters">
            {chapters.map(([time, name], index) => (
              <button
                key={time}
                aria-current={started && index === chapter ? "time" : undefined}
                onClick={() => play(time)}
              >
                <span>{clock(time)}</span>
                {name}
              </button>
            ))}
          </div>
          <Transcript jump={play} />
        </div>
        <a className="explore" href="/#demo">
          Try the call simulation <ArrowRight size={16} />
        </a>
      </main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Demonstration />);
