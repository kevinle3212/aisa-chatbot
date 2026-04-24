"use client";

import { useChat } from "ai/react";
import { useRef, useEffect } from "react";
import { ArrowUp, BrainCircuit } from "lucide-react";

export default function ChatPage() {
  const { messages, input, handleInputChange, handleSubmit, isLoading } =
    useChat({ api: "/api/chat" });

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const hasMessages = messages.length > 0;

  return (
    <div style={s.shell}>
      {/* Sidebar */}
      <aside style={s.sidebar}>
        <div style={s.logo}>
          <BrainCircuit size={20} strokeWidth={1.5} color="var(--navy)" />
          <span style={s.logoText}>AISA</span>
        </div>
        <nav style={s.nav}>
          <span style={s.navLabel}>Workspace</span>
          <div style={s.navItem}>
            <span style={s.navDot} />
            General chat
          </div>
        </nav>
        <div style={s.sidebarFooter}>
          <p style={s.footerLine}>University of Oregon</p>
          <p style={s.footerSub}>AI Student Association</p>
        </div>
      </aside>

      {/* Main */}
      <div style={s.main}>
        {/* Header */}
        <header style={s.header}>
          <div>
            <h1 style={s.heading}>Assistant</h1>
            <p style={s.subheading}>Answers grounded in AISA&rsquo;s knowledge base</p>
          </div>
          <div style={s.headerBadge}>RAG</div>
        </header>

        {/* Messages */}
        <div style={s.feed}>
          {!hasMessages && (
            <div style={s.empty}>
              <p style={s.emptyTitle}>How can I help?</p>
              <p style={s.emptyHint}>
                Ask about AI concepts, the AISA club, machine learning, or anything
                in the knowledge base.
              </p>
              <div style={s.suggestions}>
                {[
                  "What is AISA at University of Oregon?",
                  "How does RAG work?",
                  "What are large language models?",
                  "Explain vector databases",
                ].map((q) => (
                  <button
                    key={q}
                    style={s.suggestion}
                    onClick={() => {
                      handleInputChange({
                        target: { value: q },
                      } as React.ChangeEvent<HTMLInputElement>);
                      setTimeout(() => inputRef.current?.focus(), 0);
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              style={m.role === "user" ? s.rowUser : s.rowAI}
            >
              {m.role === "assistant" && (
                <div style={s.avatar}>
                  <BrainCircuit size={14} strokeWidth={1.5} color="var(--navy)" />
                </div>
              )}
              <div style={m.role === "user" ? s.bubbleUser : s.bubbleAI}>
                {m.content}
              </div>
            </div>
          ))}

          {isLoading && (
            <div style={s.rowAI}>
              <div style={s.avatar}>
                <BrainCircuit size={14} strokeWidth={1.5} color="var(--navy)" />
              </div>
              <div style={{ ...s.bubbleAI, ...s.thinking }}>
                <span className="dot">&#x2022;</span>
                <span className="dot">&#x2022;</span>
                <span className="dot">&#x2022;</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Composer */}
        <div style={s.composerWrap}>
          <form onSubmit={handleSubmit} style={s.composer}>
            <input
              ref={inputRef}
              style={s.composerInput}
              value={input}
              onChange={handleInputChange}
              placeholder="Send a message..."
              disabled={isLoading}
              autoComplete="off"
            />
            <button
              type="submit"
              style={s.sendBtn}
              disabled={isLoading || !input.trim()}
              aria-label="Send"
            >
              <ArrowUp size={16} strokeWidth={2} />
            </button>
          </form>
          <p style={s.disclaimer}>
            Responses are generated from a curated knowledge base and may not be
            fully accurate.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── Styles ─────────────────────────────────────────────────────────────── */
const s: Record<string, React.CSSProperties> = {
  shell: {
    display: "flex",
    height: "100vh",
    overflow: "hidden",
    background: "var(--bg)",
  },

  /* Sidebar */
  sidebar: {
    width: 220,
    flexShrink: 0,
    background: "var(--navy)",
    display: "flex",
    flexDirection: "column",
    padding: "24px 16px",
    gap: 32,
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  logoText: {
    fontSize: 15,
    fontWeight: 600,
    letterSpacing: "0.08em",
    color: "#FFFFFF",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    flex: 1,
  },
  navLabel: {
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.35)",
    marginBottom: 6,
  },
  navItem: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 13,
    color: "rgba(255,255,255,0.85)",
    padding: "6px 10px",
    borderRadius: 6,
    background: "rgba(255,255,255,0.08)",
    cursor: "default",
  },
  navDot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.5)",
    flexShrink: 0,
  },
  sidebarFooter: {
    borderTop: "1px solid rgba(255,255,255,0.1)",
    paddingTop: 16,
  },
  footerLine: {
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
    lineHeight: 1.4,
  },
  footerSub: {
    fontSize: 11,
    color: "rgba(255,255,255,0.3)",
    marginTop: 2,
  },

  /* Main column */
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    minWidth: 0,
  },

  /* Header */
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "20px 32px",
    borderBottom: "1px solid var(--border)",
    background: "var(--surface)",
    flexShrink: 0,
  },
  heading: {
    fontSize: 16,
    fontWeight: 600,
    color: "var(--ink)",
  },
  subheading: {
    fontSize: 12,
    color: "var(--ink-muted)",
    marginTop: 2,
  },
  headerBadge: {
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: "0.1em",
    color: "var(--navy)",
    border: "1px solid var(--navy)",
    padding: "3px 8px",
    borderRadius: 4,
  },

  /* Feed */
  feed: {
    flex: 1,
    overflowY: "auto",
    padding: "32px",
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },

  /* Empty state */
  empty: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 600,
    color: "var(--ink)",
  },
  emptyHint: {
    fontSize: 14,
    color: "var(--ink-muted)",
    textAlign: "center",
    maxWidth: 400,
    lineHeight: 1.6,
  },
  suggestions: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
    marginTop: 8,
    maxWidth: 540,
  },
  suggestion: {
    fontSize: 13,
    color: "var(--ink)",
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 20,
    padding: "7px 14px",
    cursor: "pointer",
    transition: "border-color 0.15s",
    fontFamily: "inherit",
  },

  /* Message rows */
  rowUser: {
    display: "flex",
    justifyContent: "flex-end",
  },
  rowAI: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: "50%",
    background: "var(--sand)",
    border: "1px solid var(--border)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 2,
  },

  /* Bubbles */
  bubbleUser: {
    background: "var(--navy)",
    color: "#FFFFFF",
    padding: "11px 16px",
    borderRadius: "16px 16px 4px 16px",
    maxWidth: "68%",
    fontSize: 14,
    lineHeight: 1.6,
    whiteSpace: "pre-wrap",
  },
  bubbleAI: {
    background: "var(--surface)",
    color: "var(--ink)",
    border: "1px solid var(--border)",
    padding: "11px 16px",
    borderRadius: "4px 16px 16px 16px",
    maxWidth: "68%",
    fontSize: 14,
    lineHeight: 1.6,
    whiteSpace: "pre-wrap",
  },
  thinking: {
    display: "flex",
    gap: 3,
    alignItems: "center",
    padding: "13px 16px",
    fontSize: 20,
    color: "var(--ink-muted)",
    letterSpacing: 2,
  },

  /* Composer */
  composerWrap: {
    padding: "16px 32px 24px",
    borderTop: "1px solid var(--border)",
    background: "var(--surface)",
    flexShrink: 0,
  },
  composer: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    background: "var(--bg)",
    border: "1px solid var(--border)",
    borderRadius: 10,
    padding: "6px 6px 6px 16px",
  },
  composerInput: {
    flex: 1,
    fontSize: 14,
    color: "var(--ink)",
    background: "transparent",
    border: "none",
    outline: "none",
    fontFamily: "inherit",
    padding: "6px 0",
  },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 7,
    background: "var(--navy)",
    color: "#FFFFFF",
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
    transition: "opacity 0.15s, transform 0.1s",
  },
  disclaimer: {
    fontSize: 11,
    color: "var(--ink-muted)",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 1.5,
  },
};
