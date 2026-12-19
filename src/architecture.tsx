import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Header, Footer } from "./Layout";
import { FlowDiagram } from "./FlowDiagram";
import {
  Monitor,
  Server,
  BrainCircuit,
  ArrowDown,
  ArrowUpRight,
  ScanText,
  Cpu,
} from "lucide-react";
import "./architecture.css";

const sections = [
  ["overview", "Overview"],
  ["live", "Live call flow"],
  ["documents", "Documents"],
  ["audio", "Audio & speech"],
  ["inference", "AI & decisions"],
  ["api", "API reference"],
  ["recovery", "Recovery"],
  ["summary", "Call handoff"],
  ["performance", "Performance"],
  ["physical-blockers", "Physical blockers"],
  ["limits", "Data & limits"],
] as const;

function Facts({ rows }: { rows: string[][] }) {
  return (
    <dl className="facts">
      {rows.map(([term, definition]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{definition}</dd>
        </div>
      ))}
    </dl>
  );
}

function LiveFlow() {
  const [direct, setDirect] = useState(false);
  return (
    <section id="live">
      <h2>From speech to suggestion</h2>
      <p>
        A candidate asks about a shift. Once the candidate pauses, the desktop
        sends the new dialogue to the API. The same question can take two
        different routes depending on the evidence available.
      </p>
      <div className="routes" role="group" aria-label="Response route">
        <button aria-pressed={!direct} onClick={() => setDirect(false)}>
          Hermes inference
        </button>
        <button aria-pressed={direct} onClick={() => setDirect(true)}>
          Document answer
        </button>
      </div>
      <FlowDiagram direct={direct} />
      <div className="route-note" aria-live="polite">
        {direct ? (
          <>
            <strong>Prepared answer</strong> If the listing explicitly gives the
            shift pattern and a rule matches, the API can return that detail
            immediately. It saves the turn for the next model request.
          </>
        ) : (
          <>
            <strong>Model-assisted reply</strong> If the candidate needs an
            exception to the published schedule, Hermes can suggest checking
            with the hiring team. The recruiter still decides what to say.
          </>
        )}
      </div>
      <p className="fine">
        The animation slows down each step for readability. See{" "}
        <a href="#performance">measured timings</a> for the actual tests.
      </p>
      <details>
        <summary>What travels between the six nodes?</summary>
        <Facts
          rows={[
            [
              "Call audio",
              "The microphone supplies the recruiter channel. System playback supplies the candidate channel.",
            ],
            [
              "Whisper",
              "A local speech recognizer turns audio into timestamped text. Only finalized speech enters an inference request.",
            ],
            [
              "API request",
              "The desktop sends new dialogue, the session identifier, the next turn number and response settings.",
            ],
            direct
              ? [
                  "Documents",
                  "The API checks prepared facts and the confirmed conversation for an eligible answer. A miss falls back to model inference.",
                ]
              : [
                  "Hermes",
                  "The service receives a prompt for this type of turn, relevant earlier dialogue and the current session identifier.",
                ],
            [
              "API reply",
              "The result includes the next session identifier and a short response or the string None.",
            ],
            [
              "Overlay",
              "The desktop checks for more recent speech before showing a reply. Nothing is spoken automatically.",
            ],
          ]}
        />
      </details>
    </section>
  );
}

const endpoints = [
  [
    "documents/context",
    "Extract the source documents",
    "Three PDF files in a multipart upload. The desktop limits each file to 16 MiB.",
    "Page-labelled text grouped by résumé, job listing and recruitment flow. Check the source labels before evaluating eligibility.",
  ],
  [
    "evaluate-preparedness",
    "Evaluate interview eligibility",
    "The three document texts. The historical route name remains in use.",
    "A 1–10 rating, notes, a summary and available identity fields. The desktop rejects missing notes, an empty summary or a rating outside the range.",
  ],
  [
    "prepare-ai-tool",
    "Prepare a new session",
    "The same document texts, plus accepted turns when recovering an interrupted call.",
    "A session_id for subsequent turns. The desktop allows up to 130 seconds for this request.",
  ],
  [
    "live-call/inference",
    "Process one completed turn",
    "New timestamped lines including a candidate line, the current session_id and the next turn_id. The desktop requests document answers with reasoning_effort set to none.",
    "A reply and session_id. Keep the returned identifier even when the reply is None. The live Hermes deadline is 3 seconds. Each desktop HTTP attempt has an 8-second timeout.",
  ],
  [
    "live-call/summary",
    "Draft the handoff",
    "The complete timestamped call transcript. The desktop uses the default brief format.",
    "A summary, key facts, open questions and action items. The desktop gives this operation 58 seconds. The brief generator has a 55-second deadline.",
  ],
];

function Api() {
  return (
    <section id="api">
      <h2>Recruiting API reference</h2>
      <p>
        The Windows client uses HTTP requests to FastAPI for the recruiting
        workflow. The separate WebSocket demo is outside this path. Expand a
        route to see what it accepts and returns.
      </p>
      <div className="endpoints">
        {endpoints.map(([path, title, input, output]) => (
          <details key={path}>
            <summary>
              <span>
                {title}
                <code>POST /recruitment/{path}</code>
              </span>
            </summary>
            <Facts
              rows={[
                ["Input", input],
                ["Output", output],
              ]}
            />
          </details>
        ))}
      </div>
      <h3>One synthetic exchange</h3>
      <p>
        The desktop sends only the lines added since the last accepted turn.
        Each line includes the time and speaker. These examples use fictional
        identifiers and never contact the backend.
      </p>
      <div className="sample">
        <b>Request</b>
        <pre>
          {JSON.stringify(
            {
              session_id: "example-session",
              turn_id: 3,
              reasoning_effort: "none",
              prefer_document_answers: true,
              transcript:
                "[10:14:12] Recruiter: Let’s discuss scheduling.\n[10:14:18] Candidate: How many shifts per week?",
            },
            null,
            2,
          )}
        </pre>
        <b>Possible response</b>
        <pre>
          {JSON.stringify(
            {
              reply:
                "Three 12-hour day shifts a week, with every other weekend.",
              session_id: "example-session",
            },
            null,
            2,
          )}
        </pre>
      </div>
      <details>
        <summary>Validation and error responses</summary>
        <Facts
          rows={[
            [
              "409 · Conflict",
              "The session expired, the caller submitted a conflicting retry, or the turn arrived out of order. Check the last acknowledged turn before recovering.",
            ],
            [
              "422 · Invalid input",
              "Check timestamps and speaker labels. A live request requires candidate speech. Document preference and uncertainty flags require a numbered turn.",
            ],
            [
              "502 · Invalid result",
              "The upstream reply could not be used. For example, repeated summary validation failed.",
            ],
            [
              "503 · Unavailable",
              "A missing service configuration can prevent an upstream request. Restore the dependency before retrying.",
            ],
            [
              "504 · Timeout",
              "The upstream operation exceeded its deadline. A timeout alone cannot establish whether the model received the turn.",
            ],
          ]}
        />
      </details>
    </section>
  );
}

const timings = [
  778.192, 717.201, 906.039, 1138.726, 710.777, 782.124, 848.708, 847.599,
  841.113, 1251.235, 1086.462, 829.599, 884.927, 785.112, 705.537, 780.204,
  1056.833, 888.061, 959.148, 922.122,
];
const sorted = [...timings].sort((a, b) => a - b);
const speechToApiMs = 435;
const apiRoundTripMs = Math.round(sorted[Math.ceil(sorted.length * 0.95) - 1]);
const middle = Math.floor(sorted.length / 2);
const medianMs = Math.round(
  (sorted[middle] + sorted[sorted.length - 1 - middle]) / 2,
);
const formatMs = (value: number) => value.toLocaleString("en-US") + " ms";

function Distribution() {
  const ceiling = Math.ceil(sorted[sorted.length - 1] / 200) * 200;
  const height = (value: number) => (value / ceiling) * 100 + "%";
  return (
    <figure className="bench distribution">
      <figcaption>API round trips, fastest to slowest</figcaption>
      <div className="plot" aria-hidden="true">
        {sorted.map((time, index) => (
          <i
            key={index}
            style={{ height: height(time) }}
            title={formatMs(Math.round(time))}
          />
        ))}
        <span style={{ bottom: height(apiRoundTripMs) }}>
          p95 · {formatMs(apiRoundTripMs)}
        </span>
        <span style={{ bottom: height(medianMs) }}>
          Median · {formatMs(medianMs)}
        </span>
      </div>
      <div className="extent">
        <span>Fastest · {formatMs(Math.round(sorted[0]))}</span>
        <span>Slowest · {formatMs(Math.round(sorted[sorted.length - 1]))}</span>
      </div>
      <p className="fine">
        Each bar represents one request. Half finished within{" "}
        {formatMs(medianMs)}. Only one took longer than the 95th percentile of{" "}
        {formatMs(apiRoundTripMs)}.
      </p>
    </figure>
  );
}

function Infrastructure() {
  return (
    <>
      <figure className="infrastructure">
        <figcaption>Where the work happens</figcaption>
        <div className="hosts">
          <div>
            <Monitor />
            <strong>Recruiter’s PC</strong>
            <span>
              Windows app, audio capture and local Whisper transcription
            </span>
          </div>
          <ArrowDown className="connection" aria-hidden="true" />
          <div>
            <Server />
            <strong>MedFlow API</strong>
            <span>FastAPI routes the documents and new transcript text</span>
          </div>
        </div>
        <div className="services">
          <div>
            <ScanText />
            <strong>Document OCR</strong>
            <span>Extracts text from uploaded PDFs before the interview</span>
          </div>
          <div>
            <Cpu />
            <strong>Hermes GPU host</strong>
            <span>
              Evaluates eligibility, suggests replies and drafts the handoff
            </span>
          </div>
        </div>
      </figure>
      <p className="fine">
        The desktop configuration points to FastAPI on the same PC. Service
        placement can change with configuration. OCR and Hermes are separate
        services and can share hardware. During a call the app sends new
        transcript text to the API and displays the returned suggestion.
      </p>
      <h3>What needs to change for rollout</h3>
      <table className="rollout">
        <thead>
          <tr>
            <th scope="col">Today</th>
            <th scope="col">For team use</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              Hermes runs on the developer’s personal NVIDIA GeForce RTX 5070 Ti
              workstation.
            </td>
            <td>Move inference to a dedicated, company-managed GPU server.</td>
          </tr>
          <tr>
            <td>
              The developer brings the workstation to the office. If it goes
              offline, the team loses model-assisted suggestions.
            </td>
            <td>
              Keep the server online and reachable throughout calling hours.
            </td>
          </tr>
          <tr>
            <td>The benchmark covers a single session.</td>
            <td>
              Test the expected number of concurrent calls, including document
              uploads and summaries.
            </td>
          </tr>
          <tr>
            <td>
              The recruiting workflow works end to end. Recruiter validation is
              pending.
            </td>
            <td>
              Have a recruiter complete a practice interview and verify the
              prompts and handoff.
            </td>
          </tr>
        </tbody>
      </table>
    </>
  );
}

function Performance() {
  return (
    <section id="performance">
      <h2>How fast is a suggestion?</h2>
      <p>
        On December 18, 2026, the API returned a suggestion for all 20 synthetic
        questions. The median round trip was {formatMs(medianMs)}. The full
        display time below is an estimate.
      </p>
      <figure className="bench">
        <figcaption>95th percentile benchmarks and display estimate</figcaption>
        {(
          [
            ["Speech end to API dispatch · prior", speechToApiMs],
            ["API round trip · measured", apiRoundTripMs],
            [
              "Speech end to display · estimated",
              speechToApiMs + apiRoundTripMs,
            ],
          ] as const
        ).map(([label, ms]) => (
          <div className="metric" key={label}>
            <div className="row">
              {label}
              <b>{ms.toLocaleString("en-US")} ms</b>
            </div>
            <div>
              <i style={{ width: ms / 18 + "%" }} />
            </div>
          </div>
        ))}
      </figure>
      <p>
        The earlier desktop replay measured {formatMs(speechToApiMs)} from
        speech end to dispatch. Adding that to the new API p95 gives{" "}
        {formatMs(speechToApiMs + apiRoundTripMs)}. Adding two percentiles
        cannot establish the true end-to-end p95. A new audio-to-overlay replay
        would be needed to measure it.
      </p>
      <Distribution />
      <details>
        <summary>Inspect all 20 API timings</summary>
        <p>
          Times in milliseconds, rounded to the nearest millisecond, in request
          order.
        </p>
        <div className="observations">
          {timings.map((ms, i) => (
            <div key={i}>
              <span>Turn {i + 1}</span>
              {Math.round(ms).toLocaleString("en-US")}
            </div>
          ))}
        </div>
      </details>
      <details>
        <summary>How the benchmark was run</summary>
        <p>
          One prepared session used three synthetic PDFs and 20 consecutive text
          questions. Each timer started before the HTTP POST and stopped after
          the complete reply arrived. Session setup, speech recognition and UI
          rendering were excluded. The 19th fastest result gives the
          nearest-rank 95th percentile for this sample.
        </p>
        <p>
          The test omitted the optional document preference flag, which defaults
          to false on the server. The desktop enables it. This sample does not
          measure the mix of direct answers and model requests a recruiter would
          see. Response counts also tell us nothing about factual accuracy.
        </p>
      </details>
      <details>
        <summary>What the earlier desktop replay found</summary>
        <p>
          In a separate 24-turn synthetic replay, 15 results met the 1.5-second
          deadline. Two longer answers were split at a pause, contributing to
          one missed prompt and one early change of topic. The replay used
          different pause settings from the current desktop profile.
        </p>
      </details>
    </section>
  );
}

function Architecture() {
  return (
    <>
      <Header sections={sections} />
      <main className="reading-area architecture" id="top">
        <article>
          <section id="overview">
            <div className="label">Recruiting Assistant</div>
            <h1>MedFlow architecture</h1>
            <p className="intro">
              How does a candidate’s question become a suggestion on the
              recruiter’s screen? Follow one call through the Windows app, the
              MedFlow API and the services that interpret documents and speech.
            </p>
            <div className="layers">
              {(
                [
                  [
                    Monitor,
                    "Windows desktop",
                    "Call audio, transcription and overlay",
                  ],
                  [
                    Server,
                    "MedFlow API",
                    "Documents, turn order and session state",
                  ],
                  [
                    BrainCircuit,
                    "AI services",
                    "Document recognition and Hermes inference",
                  ],
                ] as const
              ).map(([Icon, title, text], i) => (
                <div key={title}>
                  {i > 0 && <ArrowDown size={18} aria-hidden="true" />}
                  <Icon aria-hidden="true" />
                  <strong>{title}</strong>
                  <span>{text}</span>
                </div>
              ))}
            </div>
            <p className="fine">
              This guide covers the recruiting workflow. Billing and business
              development are planned. The public website runs scripted examples
              without connecting to the call system.
            </p>
          </section>
          <LiveFlow />
          <section id="documents">
            <h2>Three documents, two outputs</h2>
            <p>
              The recruiter supplies a résumé, a job listing and a recruiting
              playbook. The Windows app previews the first page of each PDF
              locally. The API sends the files for optical character recognition
              (OCR) and organizes the results by document and page.
            </p>
            <Facts
              rows={[
                [
                  "Résumé",
                  "What the candidate reports about work history, qualifications and credentials.",
                ],
                [
                  "Job listing",
                  "What the employer requires and which terms the recruiter can describe.",
                ],
                [
                  "Playbook",
                  "How to conduct the screen, which details to confirm and when requirements apply.",
                ],
              ]}
            />
            <h3>Document recognition</h3>
            <p>
              PP-DocLayoutV3 detects page regions. PaddleOCR-VL 1.6 recognizes
              content within those regions. The OCR service reconstructs reading
              order and returns page-labelled Markdown and structured data.
              Retaining page numbers helps the recruiter trace a statement back
              to its source.
            </p>
            <h3>Review and session preparation</h3>
            <p>
              The eligibility review compares documented qualifications with
              mandatory interview criteria. A separate request prepares the call
              session with the source texts. A repeat call gets a fresh session
              even when the recruiter keeps the review.
            </p>
            <details>
              <summary>How the 1–10 eligibility scale works</summary>
              <Facts
                rows={[
                  [
                    "8–10 · High",
                    "Evidence supports mandatory interview criteria.",
                  ],
                  [
                    "5–7 · Moderate",
                    "There is a partial match or a mandatory detail still needs confirmation.",
                  ],
                  [
                    "1–4 · Low",
                    "The documents show a mismatch with a mandatory interview requirement.",
                  ],
                ]}
              />
              <p>
                Missing evidence remains unknown. A credential due by the start
                date may have different timing from an interview prerequisite.
                The recruiter reviews the notes and decides what to verify.
              </p>
            </details>
          </section>
          <section id="audio">
            <h2>Audio and speech recognition</h2>
            <p>
              The desktop launches a transcription helper with two audio
              sources. It assigns the microphone to the recruiter and system
              playback to the candidate. The channel determines the speaker
              label, so an unrelated notification or another voice on the output
              device can enter the candidate stream.
            </p>
            <p>
              The helper processes 16 kHz audio in 10 ms frames. WebRTC voice
              activity detection identifies speech. A local whisper.cpp process
              uses the quantized Whisper Small model to decode it. The helper
              streams structured events back to the desktop, one JSON object per
              line.
            </p>
            <h3>When is a turn complete?</h3>
            <p>
              Speech resuming before the silence interval expires resets the
              timer. The current recruiter profile uses several thresholds to
              avoid cutting off a candidate mid-answer.
            </p>
            <Facts
              rows={[
                [
                  "120 ms",
                  "Start an early candidate decode during silence. Reuse it only if the final audio matches.",
                ],
                [
                  "400 ms",
                  "Ordinary candidate pause when the preview looks complete.",
                ],
                [
                  "450 ms",
                  "Microphone silence threshold for recruiter speech.",
                ],
                [
                  "500 ms",
                  "Longer pause for brief candidate speech of up to 900 ms.",
                ],
                [
                  "800 ms",
                  "Extended wait for a possible continuation, a missing preview or an earlier recruiter segment still in progress.",
                ],
              ]}
            />
            <p className="fine">
              These intervals describe alternative decisions. They are not
              cumulative or a guarantee of display latency.
            </p>
          </section>
          <section id="inference">
            <h2>How MedFlow chooses a reply</h2>
            <p>
              FastAPI derives the conversational cue from the latest candidate
              line. A numbered turn can use a prepared document answer when the
              client enables that option, reasoning effort is set to none and
              the transcript meets the certainty and context checks.
            </p>
            <p>
              Otherwise, the server chooses a prompt and sends the turn to
              Hermes. Hermes manages conversation history and selects the
              underlying language model on the inference server. The desktop
              does not pin a specific generation model.
            </p>
            <Facts
              rows={[
                [
                  "Direct question",
                  "Answer from approved material. If the model returns None for a question, offer to check and follow up.",
                ],
                [
                  "Explicit request",
                  "Suggest a short acknowledgment that the recruiter can use.",
                ],
                [
                  "Screening answer",
                  "Address an unresolved objection, ask for a missing detail or advance when the current step is complete.",
                ],
                [
                  "Unclear transcript",
                  "A flagged ambiguity may trigger a request to repeat a detail. Avoid treating an uncertain number or date as confirmed.",
                ],
                [
                  "Unfinished thought",
                  "Keep the turn for context. A successful reply of None clears the suggestion area.",
                ],
              ]}
            />
            <details>
              <summary>How the document route preserves context</summary>
              <p>
                For eligible single-candidate turns, the server can answer from
                prepared policies or confirmed call history. It holds the
                accepted transcript in memory for the next Hermes request. A
                deferred-context length check limits this shortcut. The next
                prompt separates earlier dialogue from the new turn so the model
                responds to the current question.
              </p>
            </details>
          </section>
          <Api />
          <section id="recovery">
            <h2>Turn order and recovery</h2>
            <p>
              Two things can happen while an answer is in flight. The connection
              can fail, or the conversation can move on. MedFlow handles these
              cases separately.
            </p>
            <h3>Prevent a duplicate reply</h3>
            <p>
              The API keeps an in-memory record of numbered turns per session.
              Turn numbers begin at 1. Retrying the latest turn with matching
              content and settings reuses its task. Changing the payload under
              the same number or skipping ahead triggers a conflict.
            </p>
            <h3>Restore interrupted context</h3>
            <p>
              The desktop retries once on a transport failure or client timeout
              if the call is still active. When recovery is needed, it prepares
              a fresh session using the source documents and up to 200
              acknowledged turns, including silent replies. If recovery fails,
              transcription can continue while suggestions wait for the next
              turn.
            </p>
            <h3>Suppress stale suggestions</h3>
            <p>
              A completed request can still be too late. If newer candidate
              speech has started or the recruiter has already responded after
              the pause, the desktop suppresses the stale suggestion while
              keeping the accepted turn in history.
            </p>
          </section>
          <section id="summary">
            <h2>From transcript to handoff</h2>
            <p>
              Stopping the call closes capture and brings the recruiter back to
              the workspace. The summary request uses the complete transcript.
              This gives the handoff generator access to both sides of the
              conversation, including turns where the overlay stayed silent.
            </p>
            <Facts
              rows={[
                [
                  "Brief",
                  "The default generator works from numbered excerpts. It checks the response format and can run a second review for commitments.",
                ],
                [
                  "Evidence",
                  "The optional evidence format selects excerpts by section, merges them and reviews supporting quotes and follow-ups.",
                ],
                [
                  "Desktop review",
                  "The response includes a summary, key facts, open questions and action items with timestamps. An action can include an owner and due date.",
                ],
              ]}
            />
            <p>
              The recruiter can edit and copy the draft, download a transcript
              or retry a failed summary. If there is no clear screening
              dialogue, the brief returns an explicit empty result.
            </p>
          </section>
          <Performance />
          <section id="physical-blockers">
            <h2>Physical blockers</h2>
            <p>
              <strong>
                The main production blocker is a dedicated GPU server for
                Hermes.
              </strong>{" "}
              The Recruiting Assistant works end to end, but the team currently
              depends on a personal computer for AI inference.
            </p>
            <Infrastructure />
            <h3>How to size the server</h3>
            <p>
              Use the RTX 5070 Ti as a starting point for comparison. Before
              choosing hardware, replay simultaneous synthetic calls and measure
              peak GPU memory use and 95th percentile response time. Repeat
              while other users prepare interviews and generate summaries to
              check whether live suggestions still arrive in time.
            </p>
          </section>
          <section id="limits">
            <h2>Data handling and open questions</h2>
            <p>
              Local transcription is only one part of the data flow. The desktop
              sends documents and transcript text to services that maintain
              their own state. Initial evaluation uses synthetic materials.
            </p>
            <Facts
              rows={[
                [
                  "Windows app",
                  "The active call is held in memory. Copying a summary or downloading a transcript creates a separate copy under the user’s control.",
                ],
                [
                  "MedFlow API",
                  "Numbered sessions expire after two hours of inactivity. Restarting the process can also remove the in-memory turn record.",
                ],
                [
                  "Hermes",
                  "The inference service stores session messages, including transcript text it receives. The API’s in-memory expiry does not set Hermes retention.",
                ],
              ]}
            />
            <h3>What to verify with recruiters</h3>
            <p>
              Use a practice interview to check soft speech, interruptions,
              corrections to pay or dates, and whether prompts arrive before the
              recruiter moves on. Compare each summary commitment with the
              transcript. Before live use, review audio capture boundaries,
              access, retention and deletion across every service.
            </p>
            <a className="return" href="/#demo">
              Try the recruiting walkthrough <ArrowUpRight size={18} />
            </a>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Architecture />);
