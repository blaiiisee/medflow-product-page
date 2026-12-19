import { useEffect, useRef, useState } from "react";
import {
  AudioLines,
  BrainCircuit,
  BookOpen,
  MessageSquareText,
  Pause,
  Play,
  Server,
  TextQuote,
} from "lucide-react";
import "./flow.css";

const stages = [
  [AudioLines, "Call audio"],
  [TextQuote, "Whisper"],
  [Server, "API request"],
  [BrainCircuit, "Hermes"],
  [Server, "API reply"],
  [MessageSquareText, "Overlay"],
] as const;
const request = "#73e3ff";
const response = "#ffda76";

export function FlowDiagram({ direct = false }: { direct?: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const [compact, setCompact] = useState(false);
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = svg.current!;
    const size = new ResizeObserver(([entry]) =>
      setCompact(entry.contentRect.width < 470),
    );
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const viewport = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    document.addEventListener("visibilitychange", update);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => {
      if (motion.matches) setPaused(true);
    };
    motion.addEventListener("change", stop);
    size.observe(el);
    viewport.observe(el);
    return () => {
      size.disconnect();
      viewport.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", stop);
    };
  }, []);
  useEffect(() => {
    if (paused || !visible) svg.current?.pauseAnimations();
    else svg.current?.unpauseAnimations();
  }, [paused, visible]);

  const width = compact ? 340 : 600;
  const left = compact ? 57 : 88;
  const right = width - left;
  const coords = [
    [left, 48],
    [width / 2, 48],
    [right, 48],
    [right, 200],
    [width / 2, 200],
    [left, 200],
  ];
  return (
    <div className="flow">
      <div className="flow-tools">
        <span>Request</span>
        <span>Response</span>
        <button
          type="button"
          aria-label={
            paused ? "Play request animation" : "Pause request animation"
          }
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>
      <svg
        ref={svg}
        viewBox={`0 0 ${width} 270`}
        role="img"
        aria-label={`Call audio passes to Whisper for transcription. FastAPI uses ${direct ? "a prepared document answer" : "Hermes"} and returns a suggestion to the desktop overlay.`}
      >
        {coords.slice(1).map(([x, y], i) => {
          const [px, py] = coords[i];
          const direction = Math.sign(x - px);
          const color = i < 3 ? request : response;
          const startX = px + direction * 31;
          const endX = x - direction * 32;
          const startY = direction ? py : py + 65;
          const endY = direction ? y : y - 32;
          const path = `M ${startX} ${startY} L ${endX} ${endY}`;
          return (
            <g key={i} fill={color}>
              <path
                d={path}
                stroke={color}
                strokeWidth="2"
                strokeOpacity=".72"
              />
              <path
                d="M-7 -5 L1 0 L-7 5Z"
                transform={`translate(${endX} ${endY}) rotate(${i < 2 ? 0 : i === 2 ? 90 : 180})`}
              />
              <g opacity="0">
                <animateMotion
                  path={path}
                  begin={i * 1.2 + "s"}
                  dur="7.2s"
                  repeatCount="indefinite"
                  calcMode="linear"
                  keyPoints="0;1;1"
                  keyTimes="0;0.135;1"
                />
                <animate
                  attributeName="opacity"
                  values="0;1;1;0;0"
                  keyTimes="0;.01;.125;.135;1"
                  begin={i * 1.2 + "s"}
                  dur="7.2s"
                  repeatCount="indefinite"
                />
                <circle r="11" opacity=".22" />
                <circle r="6" />
                <circle r="2.5" fill="white" />
              </g>
            </g>
          );
        })}
        {stages.map(([StageIcon, name], i) => {
          const Icon = direct && i === 3 ? BookOpen : StageIcon;
          const label = direct && i === 3 ? "Documents" : name;
          const [x, y] = coords[i];
          const color = i < 3 ? request : response;
          return (
            <g key={label} transform={`translate(${x} ${y})`}>
              <rect
                x="-27"
                y="-27"
                width="54"
                height="54"
                rx="14"
                fill="#144983"
                stroke={color}
                strokeWidth="1.5"
              />
              <rect
                x="-27"
                y="-27"
                width="54"
                height="54"
                rx="14"
                fill={color}
                opacity="0"
              >
                <animate
                  attributeName="opacity"
                  values=".6;0;0"
                  keyTimes="0;.12;1"
                  begin={i * 1.2 - 0.2 + "s"}
                  dur="7.2s"
                  repeatCount="indefinite"
                />
              </rect>
              <Icon x="-14" y="-14" size={28} strokeWidth={1.7} color="white" />
              <text
                y="52"
                textAnchor="middle"
                fill="white"
                fontWeight="500"
                fontSize={compact ? 15 : 17}
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
