import { createRoot } from "react-dom/client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  CirclePlay,
  FileText,
  Check,
  Copy,
  Pencil,
} from "lucide-react";
import { Call } from "./Call";
import "./style.css";
import { Header, Footer } from "./Layout";

import {
  UserRoundSearch,
  ReceiptText,
  Handshake,
  ClipboardPen,
  Headset,
  List,
} from "lucide-react";

const modes = [
  {
    title: "Recruiting Assistant",
    icon: UserRoundSearch,
    available: true,
    tasks: [
      "Review candidate eligibility",
      "Suggest interview questions",
      "Draft a candidate handoff",
    ],
  },
  {
    title: "Billing Assistant",
    icon: ReceiptText,
    available: false,
    tasks: [
      "Check call readiness",
      "Suggest replies to objections",
      "Summarize billing follow-ups",
    ],
  },
  {
    title: "Business Development Assistant",
    icon: Handshake,
    available: false,
    tasks: [
      "Estimate facility interest",
      "Suggest questions on staffing",
      "Summarize next steps",
    ],
  },
];
const taskIcons = [ClipboardPen, Headset, List];

function AgentModes() {
  return (
    <figure className="modes reveal">
      <figcaption>MedFlow agent modes</figcaption>
      <div className="mode-grid">
        {modes.map(({ title, icon: Icon, available, tasks }) => (
          <div key={title} className={available ? "mode available" : "mode"}>
            <h3>
              <Icon size={26} aria-hidden="true" />
              {title}
            </h3>
            <span>{available ? "Working end to end" : "Planned"}</span>
            <ul>
              {tasks.map((task, i) => {
                const TaskIcon = taskIcons[i];
                return (
                  <li key={task}>
                    <TaskIcon size={17} aria-hidden="true" />
                    {task}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </figure>
  );
}
function Preparation() {
  return (
    <div className="stage reveal">
      <div className="workspace">
        <div className="row">
          <img src="/icon.png" alt="" />
          Recruiting Assistant
        </div>
        <div className="files">
          {["Résumé", "Job listing", "Recruiting playbook"].map((label) => (
            <div key={label}>
              <FileText />
              {label}
              <Check size={16} />
            </div>
          ))}
        </div>
        <div className="review">
          <div className="row">
            Jordan Lee <span>8/10 · High eligibility</span>
          </div>
          <small>Registered nurse · Medical-surgical unit</small>
          <p>
            Two years of inpatient experience. Confirm weekend availability and
            earliest start date.
          </p>
        </div>
      </div>
    </div>
  );
}

function Handoff() {
  const field = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState("");
  const [draft, change] = useState(
    "Jordan can work alternating weekends and could start in six weeks.\n\nNext step\nConfirm the start date with the hiring team before arranging the nurse manager interview.",
  );
  useLayoutEffect(() => {
    const element = field.current!;
    function fit() {
      element.style.height = "auto";
      element.style.height =
        element.scrollHeight +
        element.offsetHeight -
        element.clientHeight +
        "px";
    }
    let width = element.clientWidth;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth !== width) {
        width = element.clientWidth;
        fit();
      }
    });
    observer.observe(element);
    document.fonts.addEventListener("loadingdone", fit);
    fit();
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", fit);
    };
  }, [draft]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied("Copied");
    } catch {
      setCopied("Select the text and copy manually");
    }
  }
  return (
    <div className="stage reveal">
      <div className="workspace">
        <div className="row">
          <Pencil size={17} />
          Interview summary
        </div>
        <textarea
          ref={field}
          aria-label="Edit sample interview summary"
          value={draft}
          onChange={(e) => {
            change(e.target.value);
            setCopied("");
          }}
        />
        <div className="row">
          <small role="status">{copied}</small>
          <button className="copy" onClick={copy}>
            <Copy size={16} />
            Copy summary
          </button>
        </div>
      </div>
    </div>
  );
}

const sections = [
  ["workflow", "How it works"],
  ["demo", "Try the simulation"],
  ["next", "Next steps"],
] as const;

const architectureTopics = {
  documents: "document processing",
  live: "the animated live call diagram",
  summary: "the post-call handoff",
};

function ArchitectureLink({
  topic,
}: {
  topic: keyof typeof architectureTopics;
}) {
  return (
    <a
      className="explore"
      href={`/architecture/#${topic}`}
      aria-label={`See how it works — ${architectureTopics[topic]}`}
    >
      See how it works <ArrowRight size={15} aria-hidden="true" />
    </a>
  );
}

function App() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.1 },
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <Header sections={sections} home />
      <main id="top">
        <section className="hero">
          <h1>
            Meet <em>MedFlow</em>
          </h1>
          <p>
            A live-call assistant for recruiters, billers, and business
            development teams.
          </p>
          <small className="hero-credit">
            Developed by Ivan Blaise Gonzales
          </small>
          <Call hero />
          <div className="hero-links">
            <a href="#workflow" className="explore">
              See how it works <ArrowDown size={17} />
            </a>
            <a href="/demonstration/" className="explore">
              Watch demonstration <CirclePlay size={18} />
            </a>
          </div>
        </section>
        <div className="reading-area">
          <article>
            <section id="workflow">
              <h2>How MedFlow works</h2>
              <p>
                MedFlow is a live-call assistant for Xenon Health and Level
                Permanent Healthcare Placement.{" "}
                <strong>
                  The Recruiting Assistant already works end to end.
                </strong>{" "}
                It reviews candidate documents, suggests what to say during the
                interview, and drafts an editable handoff after the call.
              </p>
              <p>
                The desktop app hasn’t been released for team use yet.{" "}
                <a className="watch-link" href="/demonstration/">
                  Watch the recorded demonstration{" "}
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
              </p>
              <AgentModes />
              <p>
                This page simulates the workflow using a fictional interview
                with Jordan Lee, a nurse applying for a hospital position.
              </p>
              <div className="label">Before the call</div>
              <h2>Know what to ask</h2>
              <p>
                The recruiter adds three PDFs. MedFlow compares Jordan’s
                experience, skills, credentials, and availability with the job
                requirements. The score shows how well Jordan meets the criteria
                for an interview. MedFlow also flags details to confirm during
                the call.
              </p>
              <Preparation />
              <div className="caption">
                <ArchitectureLink topic="documents" />
              </div>
            </section>
            <section id="demo">
              <div className="label">During the call</div>
              <h2>Answer without losing your place</h2>
              <p>
                When Jordan pauses, MedFlow can suggest a short response or the
                next question in a floating window. The recruiter decides what
                to say.
              </p>
              <p>
                Choose a scenario to see how MedFlow responds. Each example is
                independent.
              </p>
              <div className="stage reveal">
                <Call />
              </div>
              <div className="caption">
                Simulated call with scripted replies. No microphone or uploads
                needed.
                <ArchitectureLink topic="live" />
              </div>
            </section>
            <section>
              <div className="label">After the call</div>
              <h2>Leave with a clear handoff</h2>
              <p>
                MedFlow drafts a summary and flags open commitments. The
                recruiter can edit and copy it, or download the transcript in
                the desktop app. Try editing the sample below.
              </p>
              <Handoff />
              <div className="caption">
                <ArchitectureLink topic="summary" />
              </div>
            </section>
            <section id="next">
              <h2>Next steps</h2>
              <ol>
                <li>
                  <h3>Recruiting Assistant</h3>
                  <span className="milestone">
                    Working · Refinement underway
                  </span>
                  <p>
                    Test the app with a recruiter in a practice interview. Use
                    their feedback to simplify preparation, improve the timing
                    of suggestions, and make the summary easier to review.
                    Repeat until the recruiter can complete the workflow
                    comfortably.
                  </p>
                </li>
                <li>
                  <h3>Business Development Assistant</h3>
                  <span className="milestone">Planned</span>
                  <p>
                    Once recruiting is ready, adapt the workflow for facility
                    outreach, with prompts about staffing needs and agreed
                    follow-ups.
                  </p>
                </li>
                <li>
                  <h3>Billing Assistant</h3>
                  <span className="milestone">Planned</span>
                  <p>
                    Extend the approach to billing calls, helping billers
                    identify missing details and document next actions.
                  </p>
                </li>
                <li>
                  <h3>Prepare for team use</h3>
                  <span className="milestone">Infrastructure required</span>
                  <p>
                    Set up the production server and test simultaneous calls
                    before rolling MedFlow out to the teams.
                  </p>
                </li>
              </ol>
              <p>
                <strong>
                  MedFlow needs a{" "}
                  <a href="/architecture/#physical-blockers">
                    dedicated, company-managed GPU server
                  </a>{" "}
                  before rollout.
                </strong>{" "}
                The AI currently runs on the developer’s personal computer. A
                dedicated server would keep live assistance available without
                relying on that computer being in the office.
              </p>
            </section>
          </article>
        </div>
      </main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
