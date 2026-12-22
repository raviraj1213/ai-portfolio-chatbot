import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./App.css";
import { clearHistory, loadHistory, streamChat } from "./api.js";
import {
  ArrowUpIcon,
  CheckIcon,
  CopyIcon,
  LogoIcon,
  MoonIcon,
  PanelIcon,
  PencilIcon,
  StopIcon,
  SunIcon,
  TrashIcon,
} from "./icons.jsx";

const SUGGESTIONS = [
  {
    label: "Candidate overview",
    text: "Give me a short overview of this candidate's profile.",
  },
  {
    label: "Strengths & skills",
    text: "What are this candidate's strongest skills?",
  },
  {
    label: "Hardest project",
    text: "Which project was the hardest, and why?",
  },
  {
    label: "Hiring fit",
    text: "Why should we hire this candidate?",
  },
];

const CHATS_KEY = "chats";
const ACTIVE_KEY = "activeChatId";
const THEME_KEY = "theme";

// Wraps tables so they can scroll sideways on narrow screens
function TableWrap(props) {
  const attrs = { ...props };
  delete attrs.node;

  return (
    <div className="tbl-wrap">
      <table {...attrs} />
    </div>
  );
}

// The model sometimes writes raw <br> tags inside answers
function toMarkdown(text) {
  return text.replace(/<br\s*\/?>/gi, "\n");
}

function readChats() {
  try {
    const raw = JSON.parse(localStorage.getItem(CHATS_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function makeChat(title = "New chat") {
  return { id: crypto.randomUUID(), title, created: Date.now() };
}

function persistChats(chats) {
  localStorage.setItem(CHATS_KEY, JSON.stringify(chats));
}

export default function App() {
  const [chats, setChats] = useState(() => {
    const saved = readChats();
    if (saved.length) return saved;
    const first = makeChat();
    persistChats([first]);
    return [first];
  });

  const [activeId, setActiveId] = useState(() => {
    const savedId = localStorage.getItem(ACTIVE_KEY);
    const known = readChats().some((c) => c.id === savedId);
    return known ? savedId : readChats()[0].id;
  });

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [job, setJob] = useState("");
  const [jobOpen, setJobOpen] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(null);
  const [sideOpen, setSideOpen] = useState(() => window.innerWidth >= 900);
  const [dark, setDark] = useState(() => localStorage.getItem(THEME_KEY) === "dark");

  const abortRef = useRef(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const loadToken = useRef(0);
  const initialId = useRef(activeId);

  const activeChat = chats.find((c) => c.id === activeId);

  // Persist chat list and active chat
  useEffect(() => persistChats(chats), [chats]);
  useEffect(() => localStorage.setItem(ACTIVE_KEY, activeId), [activeId]);

  // Load history for the chat that was open on first render
  useEffect(() => {
    fetchHistory(initialId.current, ++loadToken.current);
  }, []);

  function fetchHistory(id, token) {
    loadHistory(id)
      .then((history) => {
        if (token !== loadToken.current) return;
        setMessages(history);
        setBusy(false);
      })
      .catch(() => {
        if (token !== loadToken.current) return;
        setError("Can't reach the server. Start the backend, then refresh.");
        setBusy(false);
      });
  }

  // Switch to another chat and load its history
  function openChat(id) {
    if (!id) return;

    setActiveId(id);
    setBusy(true);
    setError("");
    setMessages([]);
    fetchHistory(id, ++loadToken.current);
  }

  // Keep the view scrolled to the newest message
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  // Manage dark / light theme
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  }, [dark]);

  // Auto-grow the composer textarea
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 190)}px`;
  }, [input]);

  async function send(text) {
    const question = (text || "").trim();

    if (!question || busy) return;

    const targetId = activeId;

    setBusy(true);
    setError("");
    setInput("");

    // Title the chat after the first question
    setChats((old) =>
      old.map((c) =>
        c.id === targetId && c.title === "New chat"
          ? { ...c, title: question.slice(0, 42) }
          : c
      )
    );

    setMessages((old) => [
      ...old,
      { role: "user", content: question },
      { role: "assistant", content: "" },
    ]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamChat(
        {
          session_id: targetId,
          message: question,
          job_description: job,
        },
        (chunk) =>
          setMessages((old) => {
            const last = old[old.length - 1];
            return [
              ...old.slice(0, -1),
              { ...last, content: last.content + chunk },
            ];
          }),
        controller.signal
      );
    } catch (err) {
      if (err?.name === "AbortError") {
        // Stopped by the user — keep whatever arrived
      } else {
        setMessages((old) => old.slice(0, -2));
        setInput(question);
        setError("The message wasn't sent. Check the backend and try again.");
      }
    } finally {
      abortRef.current = null;
      setBusy(false);
    }
  }

  function stop() {
    abortRef.current?.abort();
  }

  function newChat() {
    if (busy) return;
    const fresh = makeChat();
    setChats((old) => [fresh, ...old]);
    setInput("");
    openChat(fresh.id);
    if (window.innerWidth < 900) setSideOpen(false);
  }

  async function removeChat(id, event) {
    event.stopPropagation();
    if (busy) return;

    const remaining = chats.filter((c) => c.id !== id);
    const next = remaining.length ? remaining : [makeChat()];
    setChats(next);

    if (id === activeId) {
      openChat(next[0].id);
    }

    clearHistory(id).catch(() => {});
  }

  function selectChat(id) {
    if (busy || id === activeId) return;
    openChat(id);
    if (window.innerWidth < 900) setSideOpen(false);
  }

  async function copy(text, index) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(index);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      setError("Unable to copy. Check clipboard permissions.");
    }
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(input);
    }
  }

  const sortedChats = [...chats].sort((a, b) => b.created - a.created);
  const lastMsg = messages[messages.length - 1];
  const streaming = Boolean(busy && lastMsg && lastMsg.role === "assistant");

  return (
    <div className={`app ${sideOpen ? "side-open" : ""}`}>
      <aside className="sidebar">
        <div className="side-top">
          <button
            className="icon-btn"
            onClick={() => setSideOpen(false)}
            aria-label="Close sidebar"
            title="Close sidebar"
          >
            <PanelIcon />
          </button>

          <button className="new-chat" onClick={newChat}>
            <PencilIcon />
            <span>New chat</span>
          </button>
        </div>

        <nav className="chat-list" aria-label="Chat history">
          <p className="side-label">Chats</p>

          {sortedChats.map((c) => (
            <div
              key={c.id}
              className={`chat-item ${c.id === activeId ? "active" : ""}`}
              onClick={() => selectChat(c.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && selectChat(c.id)}
            >
              <span className="chat-title">{c.title}</span>

              <button
                className="chat-del"
                onClick={(e) => removeChat(c.id, e)}
                aria-label="Delete chat"
                title="Delete chat"
              >
                <TrashIcon />
              </button>
            </div>
          ))}
        </nav>

        <div className="side-foot">
          <button
            className="foot-row"
            onClick={() => setDark(!dark)}
            aria-label="Toggle theme"
          >
            {dark ? <SunIcon /> : <MoonIcon />}
            <span>{dark ? "Light mode" : "Dark mode"}</span>
          </button>

          <div className="me">
            <span className="me-avatar">
              <LogoIcon size={16} />
              <img
                className="me-photo"
                src="/profile.jpeg"
                alt="Ravi"
                onError={(e) => e.currentTarget.remove()}
              />
            </span>
            <span className="me-text">
              <strong>Ravi Portfolio</strong>
              <small>Recruiter assistant</small>
            </span>
          </div>
        </div>
      </aside>

      {sideOpen && (
        <div
          className="backdrop"
          onClick={() => setSideOpen(false)}
          aria-hidden="true"
        />
      )}

      <section className="chat">
        <header className="topbar">
          <button
            className="icon-btn toggle"
            onClick={() => setSideOpen(true)}
            aria-label="Open sidebar"
            title="Open sidebar"
            style={{ display: sideOpen ? "none" : "grid" }}
          >
            <PanelIcon />
          </button>

          <span className="top-title">
            {activeChat?.title === "New chat" ? "New chat" : activeChat?.title}
          </span>

          <button className="top-new" onClick={newChat} aria-label="New chat" title="New chat">
            <PencilIcon />
          </button>
        </header>

        <main className="messages" ref={scrollRef}>
          <div className="stream">
            {messages.length === 0 && !busy && (
              <div className="welcome">
                <span className="welcome-logo">
                  <LogoIcon size={30} />
                </span>
                <h2>How can I help you today?</h2>
                <p className="welcome-sub">
                  Ask anything about this candidate&apos;s skills, projects,
                  experience or fit for your role.
                </p>

                <div className="suggestions">
                  {SUGGESTIONS.map((s) => (
                    <button key={s.label} className="sug" onClick={() => send(s.text)}>
                      <span className="sug-icon">
                        <LogoIcon size={15} />
                      </span>
                      <span className="sug-body">
                        <strong>{s.label}</strong>
                        <small>{s.text}</small>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="msg user">
                  <div className="bubble">{m.content}</div>
                </div>
              ) : (
                <div key={i} className="msg assistant">
                  <span className="ava">
                    <LogoIcon size={16} />
                  </span>

                  <div className="body">
                    {m.content ? (
                      <div className="md">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{ table: TableWrap }}
                        >
                          {toMarkdown(m.content)}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <div className="thinking">
                        <span className="dot" />
                        <span className="dot" />
                        <span className="dot" />
                      </div>
                    )}

                    {streaming && i === messages.length - 1 && m.content && (
                      <span className="caret" />
                    )}

                    {m.content && !(streaming && i === messages.length - 1) && (
                      <div className="actions">
                        <button
                          className="act"
                          onClick={() => copy(m.content, i)}
                          aria-label="Copy message"
                        >
                          {copied === i ? <CheckIcon /> : <CopyIcon />}
                          <span>{copied === i ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            )}
          </div>
        </main>

        <footer className="composer-area">
          {jobOpen && (
            <div className="job-panel">
              <label htmlFor="jd">Job description</label>
              <textarea
                id="jd"
                rows="5"
                maxLength={8000}
                value={job}
                onChange={(e) => setJob(e.target.value)}
                placeholder="Paste the job description to check how well this candidate fits the role…"
              />
              <div className="job-actions">
                <button
                  className="ghost"
                  onClick={() => {
                    setJob("");
                    setJobOpen(false);
                  }}
                >
                  Remove
                </button>
                <button className="ghost" onClick={() => setJobOpen(false)}>
                  Done
                </button>
              </div>
            </div>
          )}

          <div className="job-row">
            <button
              className={`job-pill ${job ? "on" : ""}`}
              onClick={() => setJobOpen((v) => !v)}
            >
              {job ? "Job description added ✓" : "+ Add job description"}
            </button>
          </div>

          <div className="composer">
            <textarea
              ref={inputRef}
              rows="1"
              maxLength={8000}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Ask about this candidate…"
              aria-label="Your question"
            />

            {busy ? (
              <button className="send" onClick={stop} aria-label="Stop" title="Stop">
                <StopIcon />
              </button>
            ) : (
              <button
                className="send"
                onClick={() => send(input)}
                disabled={!input.trim()}
                aria-label="Send"
                title="Send"
              >
                <ArrowUpIcon />
              </button>
            )}
          </div>

          <p className="disclaimer">AI can make mistakes. Verify important information.</p>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </footer>
      </section>
    </div>
  );
}
