import { useState, useRef, useEffect } from 'react';
import { useAI } from '../hooks/useAI';

const INITIAL_MESSAGE = {
  role: 'assistant',
  content: `Olá! Sou ARIA, sua assistente pessoal. 🧠

Posso te ajudar com o plano de hoje, tirar dúvidas de estudo, ajustar sua rotina, falar sobre a prova, sobre o livro... ou o que precisar. Como posso te ajudar?`,
};

export default function ChatView({ appState, history, onUpdateHistory, onBack }) {
  const { call, loading } = useAI();
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const messages = history.length > 0 ? history : [INITIAL_MESSAGE];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');

    const userMsg = { role: 'user', content: text };
    const newHistory = [...messages, userMsg].slice(-40);
    onUpdateHistory(newHistory);

    const last12 = newHistory.slice(-12);
    const reply = await call(appState, last12);

    const assistantMsg = { role: 'assistant', content: reply };
    onUpdateHistory([...newHistory, assistantMsg].slice(-40));
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh' }}>
      {/* Header */}
      <div style={{
        background: 'var(--card)',
        borderBottom: '1px solid var(--border)',
        padding: '0.875rem 1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        flexShrink: 0,
      }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '1.1rem', padding: 0 }}>←</button>
        <span style={{ fontSize: '1.5rem' }}>🧠</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '1rem' }}>ARIA</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} />
            <span style={{ fontSize: '0.72rem', color: 'var(--green)' }}>Online</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-scroll" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {messages.map((msg, i) => (
          <Bubble key={i} msg={msg} />
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '1.2rem' }}>🧠</span>
            <div style={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: '1rem 1rem 1rem 0.25rem',
              padding: '0.75rem 1rem',
              color: 'var(--muted)',
              fontSize: '0.875rem',
              animation: 'pulse 1.5s ease-in-out infinite',
            }}>
              pensando...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        borderTop: '1px solid var(--border)',
        padding: '0.75rem 1rem',
        paddingBottom: `calc(0.75rem + env(safe-area-inset-bottom))`,
        display: 'flex',
        gap: '0.5rem',
        background: 'var(--card)',
        flexShrink: 0,
      }}>
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Mensagem para ARIA..."
          rows={1}
          style={{ resize: 'none', flex: 1, maxHeight: '120px' }}
        />
        <button
          onClick={send}
          disabled={loading || !input.trim()}
          style={{
            background: 'var(--primary)',
            border: 'none',
            borderRadius: '0.625rem',
            color: '#fff',
            fontSize: '1.1rem',
            padding: '0 0.875rem',
            cursor: 'pointer',
            opacity: loading || !input.trim() ? 0.4 : 1,
            transition: 'opacity 0.2s',
            flexShrink: 0,
          }}
        >
          →
        </button>
      </div>
    </div>
  );
}

function Bubble({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', gap: '0.5rem', alignItems: 'flex-end' }}>
      {!isUser && <span style={{ fontSize: '1.2rem', flexShrink: 0 }}>🧠</span>}
      <div style={{
        background: isUser ? 'var(--primary)' : 'var(--card)',
        border: isUser ? 'none' : '1px solid var(--border)',
        borderRadius: isUser ? '1rem 1rem 0.25rem 1rem' : '1rem 1rem 1rem 0.25rem',
        padding: '0.75rem 1rem',
        maxWidth: '80%',
        fontSize: '0.875rem',
        lineHeight: 1.6,
        whiteSpace: 'pre-wrap',
        color: isUser ? '#fff' : 'var(--text)',
      }}>
        {msg.content}
      </div>
    </div>
  );
}
