import { useState, useRef, useEffect } from "react";
import { Menu, X, ArrowUp } from "lucide-react";
import "./style.css";

type NavProps = {
  sections: readonly (readonly [string, string])[];
  home?: boolean;
};
export function Header({ sections, home = false }: Partial<NavProps>) {
  // The browser may try to restore a section or scroll offset while the
  // document still contains only the empty React root.
  useEffect(() => {
    const remember = () => {
      history.replaceState({ ...history.state, medflowY: window.scrollY }, "");
    };
    window.addEventListener("pagehide", remember);
    return () => window.removeEventListener("pagehide", remember);
  }, []);
  useEffect(() => {
    const navigation = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    const hash = location.hash;
    const target = document.getElementById(hash.slice(1));
    const saved =
      navigation?.type === "back_forward" ? history.state?.medflowY : undefined;
    if (!target && typeof saved !== "number") return;
    const controller = new AbortController();
    const cancel = () => controller.abort();
    for (const event of [
      "wheel",
      "touchstart",
      "keydown",
      "pointerdown",
      "hashchange",
    ]) {
      window.addEventListener(event, cancel, { signal: controller.signal });
    }
    const align = () => {
      if (typeof saved === "number") {
        window.scrollTo({ top: saved, behavior: "instant" });
      } else {
        target?.scrollIntoView({ behavior: "instant" });
      }
    };
    align();
    document.fonts.ready.then(() => {
      if (!controller.signal.aborted && location.hash === hash) align();
      cancel();
    });
    return cancel;
  }, []);

  return (
    <header>
      <div className="bar">
        {sections && <SectionNavigation sections={sections} home={home} />}
        <Brand />
        <nav className="pages" aria-label="Main">
          <a href="/" aria-current={home ? "page" : undefined}>
            Home
          </a>
          <a
            href="/demonstration/"
            aria-current={!sections ? "page" : undefined}
          >
            Demonstration
          </a>
          <a
            href="/architecture/"
            aria-current={sections && !home ? "page" : undefined}
          >
            Architecture
          </a>
        </nav>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <Brand />
      <small className="project-credit">
        Developed by <strong>Ivan Blaise Gonzales</strong>
        <span>Software Developer Associate · Xenon Health</span>
      </small>
      <a href="#top">
        Back to top <ArrowUp size={16} />
      </a>
    </footer>
  );
}
function Brand() {
  return (
    <a className="brand" href="/">
      <img src="/icon.png" alt="" />
      MedFlow
    </a>
  );
}

function SectionNavigation({ sections, home }: NavProps) {
  const [pastHero, setPastHero] = useState(false);
  const [active, setActive] = useState<string>(sections[0][0]);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const targets = sections.map(([id]) => document.getElementById(id)!);
    const rootStyle = getComputedStyle(document.documentElement);
    const update = () => {
      // Use the same boundary as the "See how it works" anchor.
      const pastIntro =
        targets[0].getBoundingClientRect().top <=
        (parseFloat(rootStyle.scrollPaddingTop) || 0) + 1;
      setPastHero(pastIntro);
      if (home && !pastIntro) setOpen(false);
      const atEnd =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;
      const current = targets
        .filter(
          (el) =>
            el.getBoundingClientRect().top <=
            Math.max(110, window.innerHeight * 0.3),
        )
        .pop();
      setActive(
        atEnd
          ? sections[sections.length - 1][0]
          : (current?.id ?? sections[0][0]),
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [home, sections]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  if (home && !pastHero) return null;

  return (
    <div ref={menu} className="section-menu">
      <button
        ref={button}
        aria-controls="sections"
        aria-expanded={open}
        aria-label="Page sections"
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={21} /> : <Menu size={21} />}
      </button>
      <nav id="sections" aria-label="On this page">
        {sections.map(([id, label]) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={active === id ? "location" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}
