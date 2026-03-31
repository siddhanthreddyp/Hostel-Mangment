import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { chatbotAPI } from '../../services/api';

const SUGGESTIONS = ['Room availability?', "What's for lunch?", 'Hostel rules', 'How to apply?', 'Hostel fees'];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: "👋 Hi! I'm your Hostel Assistant. Ask me anything about rooms, food, rules, or allocation!\n\nTry: \"Are rooms available?\" or \"What's for lunch today?\"" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(m => [...m, { role: 'user', text: msg }]);
    setLoading(true);
    try {
      const res = await chatbotAPI.send(msg);
      setMessages(m => [...m, { role: 'bot', text: res.data.data.reply }]);
    } catch {
      setMessages(m => [...m, { role: 'bot', text: 'Sorry, I\'m having trouble responding right now. Please try again.' }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="chatbot-wrapper">
      {open && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div style={{ background: 'rgba(255,255,255,.2)', borderRadius: '50%', padding: 6, display: 'flex' }}>
              <Bot size={16} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '.875rem' }}>Hostel Assistant</div>
              <div style={{ fontSize: '.7rem', opacity: .8 }}>● Online</div>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
              <X size={18} />
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.role}`}>
                {m.role === 'bot' && (
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                    <Bot size={14} color="#4f46e5" />
                  </div>
                )}
                <div className={`chat-bubble ${m.role}`}>{m.text}</div>
              </div>
            ))}
            {loading && (
              <div className="chat-msg">
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Bot size={14} color="#4f46e5" />
                </div>
                <div className="chat-bubble bot" style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                  {[0,1,2].map(i => (
                    <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#94a3b8',
                      animation: `bounce .6s ${i * .15}s infinite alternate` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestions */}
          <div style={{ padding: '8px 14px 0', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => send(s)}
                style={{ fontSize: '.7rem', padding: '3px 9px', background: '#f1f5f9', border: '1px solid #e2e8f0',
                  borderRadius: 12, cursor: 'pointer', color: '#475569', fontFamily: 'inherit', fontWeight: 500 }}>
                {s}
              </button>
            ))}
          </div>

          <div className="chatbot-input">
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Type a message…" disabled={loading} />
            <button className="btn btn-primary btn-sm" onClick={() => send()} disabled={loading || !input.trim()}>
              <Send size={14} />
            </button>
          </div>
        </div>
      )}
      <button className="chatbot-toggle" onClick={() => setOpen(v => !v)}>
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>
      <style>{`@keyframes bounce { to { transform: translateY(-4px); } }`}</style>
    </div>
  );
}
