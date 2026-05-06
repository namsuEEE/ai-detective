'use client';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { generateResponse, calculateSuspicion } from '@/engine/DialogueEngine';

interface Suspect {
  id: string;
  name: string;
  role: string;
  avatar: string;
  color: string;
  suspicionLevel: number;
  personality: string;
  background: string;
  alibi: string;
  deception: number;
  openness: number;
  dialogue: { greeting: string; keywords: Record<string, string> };
}

const QUICK_QUESTIONS = [
  'Tell me about your alibi',
  'Where were you that night?',
  'What is your relationship with the victim?',
  'Who do you think did this?',
  'Tell me about the money',
  'What do you know about the access logs?',
];

export default function ChatInterface() {
  const { caseData, selectedSuspect, setSelectedSuspect, chatHistories, addChatMessage, markSuspectInterrogated } = useGameStore();
  const c = caseData as Record<string, unknown>;
  const suspects = (c?.suspects ?? []) as Suspect[];

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const contextRef = useRef<Record<string, { suspectId: string; askedKeywords: Set<string>; suspicionDelta: number; turnCount: number }>>({});

  const activeSuspect = suspects.find(s => s.id === selectedSuspect);
  const history = selectedSuspect ? (chatHistories[selectedSuspect] ?? []) : [];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isTyping]);

  const getOrCreateContext = (suspectId: string) => {
    if (!contextRef.current[suspectId]) {
      contextRef.current[suspectId] = { suspectId, askedKeywords: new Set(), suspicionDelta: 0, turnCount: 0 };
    }
    return contextRef.current[suspectId];
  };

  const handleSelectSuspect = (s: Suspect) => {
    setSelectedSuspect(s.id);
    const ctx = getOrCreateContext(s.id);
    const history = chatHistories[s.id] ?? [];
    if (history.length === 0) {
      addChatMessage(s.id, { role: 'suspect', content: s.dialogue.greeting, timestamp: Date.now() });
      markSuspectInterrogated(s.id);
    }
    ctx.turnCount++;
  };

  const sendMessage = async () => {
    if (!input.trim() || !activeSuspect || isTyping) return;
    const msg = input.trim();
    setInput('');

    addChatMessage(activeSuspect.id, { role: 'player', content: msg, timestamp: Date.now() });

    setIsTyping(true);
    const ctx = getOrCreateContext(activeSuspect.id);

    const { response, matchedKey } = generateResponse(msg, activeSuspect, {
      suspectId: activeSuspect.id,
      askedKeywords: ctx.askedKeywords,
      suspicionDelta: ctx.suspicionDelta,
      turnCount: ctx.turnCount,
    });

    if (matchedKey) ctx.askedKeywords.add(matchedKey);
    ctx.turnCount++;

    // Simulate typing delay
    const delay = 600 + Math.random() * 1000;
    await new Promise(r => setTimeout(r, delay));

    setIsTyping(false);
    addChatMessage(activeSuspect.id, { role: 'suspect', content: response, timestamp: Date.now() });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const suspicionLevel = activeSuspect
    ? calculateSuspicion(
        activeSuspect.suspicionLevel,
        getOrCreateContext(activeSuspect.id),
        null
      )
    : 0;

  return (
    <div className="flex h-full overflow-hidden">
      {/* Suspect list */}
      <div className="w-64 border-r border-[var(--border-subtle)] flex flex-col bg-[var(--bg-surface)]">
        <div className="p-4 border-b border-[var(--border-subtle)]">
          <p className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-widest mb-1">Persons of Interest</p>
          <h3 className="font-display font-bold text-sm text-[var(--text-primary)]">Interrogation Room</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
          {suspects.map((s) => {
            const hasChat = (chatHistories[s.id]?.length ?? 0) > 0;
            return (
              <motion.button
                key={s.id}
                className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all w-full ${
                  selectedSuspect === s.id
                    ? 'border-[var(--border-accent)] bg-[rgba(124,106,247,0.08)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[rgba(124,106,247,0.2)]'
                }`}
                onClick={() => handleSelectSuspect(s)}
                whileHover={{ x: 2 }}
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center font-display font-bold text-sm flex-shrink-0"
                  style={{ background: `${s.color}18`, color: s.color, border: `1px solid ${s.color}33` }}
                >
                  {s.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{s.name}</p>
                  <p className="font-mono text-[10px] text-[var(--text-muted)] truncate">{s.role}</p>
                </div>
                {hasChat && (
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.color }} />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {!activeSuspect ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-8">
            <div className="w-16 h-16 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-3xl">
              💬
            </div>
            <p className="text-sm text-[var(--text-secondary)]">Select a suspect to begin interrogation</p>
            <p className="font-mono text-xs text-[var(--text-muted)]">Each conversation reveals new clues</p>
          </div>
        ) : (
          <>
            {/* Suspect header */}
            <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center gap-4 bg-[var(--bg-surface)]">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-bold flex-shrink-0"
                style={{ background: `${activeSuspect.color}18`, color: activeSuspect.color, border: `1px solid ${activeSuspect.color}33` }}
              >
                {activeSuspect.avatar}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="font-display font-bold text-sm text-[var(--text-primary)]">{activeSuspect.name}</h3>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">{activeSuspect.role}</span>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-0.5 line-clamp-1">{activeSuspect.alibi}</p>
              </div>
              {/* Suspicion meter */}
              <div className="flex flex-col items-end gap-1">
                <span className="font-mono text-[9px] text-[var(--text-muted)] uppercase">Suspicion</span>
                <div className="flex items-center gap-2">
                  <div className="suspicion-meter w-24">
                    <div
                      className="suspicion-fill"
                      style={{
                        width: `${suspicionLevel}%`,
                        background: suspicionLevel > 70
                          ? 'var(--accent-danger)'
                          : suspicionLevel > 40
                          ? 'var(--accent-warning)'
                          : 'var(--accent-success)',
                      }}
                    />
                  </div>
                  <span className="font-mono text-xs font-bold" style={{
                    color: suspicionLevel > 70 ? 'var(--accent-danger)' : suspicionLevel > 40 ? 'var(--accent-warning)' : 'var(--accent-success)'
                  }}>
                    {Math.round(suspicionLevel)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-3">
              {history.map((msg, i) => (
                <motion.div
                  key={i}
                  className={`flex ${msg.role === 'player' ? 'justify-end' : 'justify-start'}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  {msg.role === 'suspect' && (
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center font-display font-bold text-xs mr-2 flex-shrink-0 self-end"
                      style={{ background: `${activeSuspect.color}18`, color: activeSuspect.color }}
                    >
                      {activeSuspect.avatar}
                    </div>
                  )}
                  <div className={msg.role === 'player' ? 'chat-bubble-player' : 'chat-bubble-suspect'}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {/* Typing indicator */}
              <AnimatePresence>
                {isTyping && (
                  <motion.div
                    className="flex justify-start"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  >
                    <div className="chat-bubble-suspect flex items-center gap-1.5 py-3 px-4">
                      {[0, 1, 2].map(i => (
                        <motion.div
                          key={i}
                          className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)]"
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={chatEndRef} />
            </div>

            {/* Quick questions */}
            <div className="px-6 pb-2 flex gap-2 overflow-x-auto">
              {QUICK_QUESTIONS.map(q => (
                <button
                  key={q}
                  className="flex-shrink-0 font-mono text-[10px] text-[var(--text-muted)] border border-[var(--border-subtle)] px-3 py-1.5 rounded-full hover:text-[var(--text-primary)] hover:border-[var(--border-accent)] transition-colors"
                  onClick={() => { setInput(q); }}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-[var(--border-subtle)] flex gap-3">
              <input
                className="game-input flex-1"
                placeholder="Ask a question or make a statement..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                style={{ cursor: 'none' }}
              />
              <motion.button
                className="btn-primary px-5 flex-shrink-0"
                onClick={sendMessage}
                disabled={!input.trim() || isTyping}
                whileTap={{ scale: 0.95 }}
                style={{ opacity: !input.trim() || isTyping ? 0.5 : 1 }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </motion.button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
