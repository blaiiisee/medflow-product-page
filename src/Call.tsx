import { useEffect, useRef, useState } from "react";
import { Pause, Play, UserRound } from "lucide-react";

const highlights = [
  {
    topic: "Schedule",
    question: "What would my shifts look like?",
    reply:
      "You’d work three 12-hour day shifts a week, with every other weekend.",
    source: "Job listing · Schedule",
  },
  {
    topic: "Interview",
    question: "Who would I meet next?",
    reply: "The next step is a video interview with the nurse manager.",
    source: "Recruiting playbook · Interviews",
  },
  {
    topic: "Start date",
    question: "Could I start in six weeks?",
    reply: "Let me check with the hiring team before I confirm a start date.",
    source: "Start date unconfirmed · Follow-up needed",
  },
];

const examples = [
  ...highlights,
  {
    topic: "Pay concern",
    question: "That’s less than I’m making now.",
    reply:
      "What hourly rate would make a move worthwhile for you? I can ask the team about it.",
    source: "Candidate concern · Confirm pay expectations",
  },
  {
    topic: "Signing bonus",
    question: "Can you guarantee a signing bonus?",
    reply:
      "I don’t see a bonus in the listing. I’ll ask the hiring team before I promise anything.",
    source: "Bonus unconfirmed · Follow-up needed",
  },
  {
    topic: "Correction",
    question: "I meant I could start in six months, not six weeks.",
    reply:
      "Thanks for clarifying. I’ll note six months and check whether that timing works.",
    source: "Candidate correction · Updated availability",
  },
  {
    topic: "Next question",
    question: "Yes, I can work every other weekend.",
    reply: "Great. What’s the earliest date you’d be able to start?",
    source: "Recruiting playbook · Next screening question",
  },
];

export function Waves() {
  return (
    <svg
      className="waves"
      viewBox="0 0 1440 400"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ink">
          <stop stopColor="#519bfb" />
          <stop offset=".26" stopColor="#1973df" />
          <stop offset=".5" stopColor="#a3d6ff" />
          <stop offset=".76" stopColor="#1973df" />
          <stop offset="1" stopColor="#519bfb" />
        </linearGradient>
      </defs>
      {[0, 1].map((group) => (
        <g key={group} stroke="url(#ink)" fill="none" strokeWidth=".85">
          {Array.from({ length: 42 }, (_, i) => {
            const t = i / 41;
            return (
              <path
                key={i}
                opacity={0.12 + 0.24 * t}
                d={
                  group
                    ? `M-20 ${160 + 150 * t} C220 ${445 - 275 * t} 350 ${-100 + 420 * t} 718 218 S1140 ${385 - 350 * t} 1460 ${85 + 184 * t}`
                    : `M-20 ${70 + 204 * t} C220 ${36 + 51 * t} 258 ${406 - 157 * t} 550 202 S760 276 940 216 S1220 ${-34 + 429 * t} 1460 ${186 - 91 * t}`
                }
              />
            );
          })}
        </g>
      ))}
    </svg>
  );
}

export function Call({ hero = false }: { hero?: boolean }) {
  const scene = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [index, select] = useState(0);
  const [cycle, restart] = useState(0);
  const [playing, play] = useState(
    () => hero && !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [listening, listen] = useState(false);
  const running = playing && visible;
  useEffect(() => {
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(scene.current!);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => {
      if (motion.matches) {
        play(false);
        listen(false);
      }
    };
    motion.addEventListener("change", stop);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const remaining = useRef(8200);
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    let advanced = false;
    const timer = setTimeout(() => {
      advanced = true;
      select((n) => (n + 1) % highlights.length);
      restart((n) => n + 1);
      listen(true);
    }, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = advanced
        ? 8200
        : Math.max(0, remaining.current - (performance.now() - start));
    };
  }, [running, cycle]);
  useEffect(() => {
    if (!listening || !visible) return;
    const timer = setTimeout(() => listen(false), 1100);
    return () => clearTimeout(timer);
  }, [cycle, listening, visible]);
  const { question, reply, source } = examples[index];
  return (
    <div
      ref={scene}
      className={hero ? "scene" : "scene interactive"}
      data-paused={hero ? !running : !visible}
    >
      {hero ? (
        <Waves />
      ) : (
        <div
          className="choices"
          role="group"
          aria-label="Choose a call scenario"
        >
          {examples.map(({ topic }, i) => (
            <button
              key={topic}
              aria-pressed={i === index}
              onClick={() => {
                select(i);
                restart((n) => n + 1);
                listen(!matchMedia("(prefers-reduced-motion: reduce)").matches);
              }}
            >
              {topic}
            </button>
          ))}
        </div>
      )}
      <div
        className="exchange"
        aria-live={hero ? "off" : "polite"}
        aria-atomic="true"
        aria-busy={listening}
      >
        <div className="candidate" key={"question-" + cycle}>
          <div className="row">
            <span className="avatar">
              <UserRound size={17} />
            </span>
            Candidate
            <span className="sound" aria-hidden="true">
              {[5, 10, 16, 8, 20, 13, 7, 14, 9, 4].map((h, i) => (
                <i
                  key={i}
                  style={{ height: h, animationDelay: i * -0.17 + "s" }}
                />
              ))}
            </span>
          </div>
          <div>{question}</div>
        </div>
        <div className="suggestion" key={"reply-" + cycle}>
          <div className="row">
            <span className="mark">
              <img src="/icon.png" alt="" />
            </span>
            MedFlow
            <span className="status">
              <i />
              {listening ? "Listening…" : "Live suggestion"}
            </span>
          </div>
          {listening ? (
            <div className="thinking">Listening to the candidate…</div>
          ) : (
            <div>
              {reply.split(" ").map((word, i) => (
                <span
                  className="word"
                  key={i}
                  style={{ animationDelay: i * 35 + "ms" }}
                >
                  {word}{" "}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      {hero ? (
        <button
          className="play"
          aria-label={playing ? "Pause animation" : "Play animation"}
          onClick={() => {
            play(!playing);
            listen(false);
          }}
        >
          {playing ? <Pause /> : <Play />}
        </button>
      ) : (
        <small>{listening ? "Reviewing the conversation…" : source}</small>
      )}
    </div>
  );
}
