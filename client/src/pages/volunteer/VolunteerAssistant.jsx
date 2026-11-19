import React, { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Bot, Send, Sparkles, User, CornerDownLeft } from 'lucide-react';

export default function VolunteerAssistant() {
  const { user } = useAuth();

  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: `Hello ${user?.name || 'there'}! I am your AI Volunteer Assistant. How can I help you today? You can ask me to find drives for your schedule, identify skill gaps, or explain role requirements.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const promptSuggestions = [
    'Find weekend teaching opportunities near me for beginners.',
    'I want to help with environmental tree planting and cleanups.',
    'What skills should I develop to become a community coordinator?',
    'Explain how match compatibility scores are calculated.',
  ];

  const handleSend = async (queryText) => {
    const query = queryText || input;
    if (!query.trim() || loading) return;

    const userMsg = { sender: 'user', text: query };
    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInput('');

    try {
      setLoading(true);
      const res = await api.post('/ai/chat', { query });
      if (res.data.success) {
        setMessages(prev => [
          ...prev,
          {
            sender: 'assistant',
            text: res.data.response,
            provider: res.data.provider,
          },
        ]);
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'assistant',
          text: 'Apologies, I encountered an issue processing your query. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '850px' }}>
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <span className="badge badge-blue">
            <Sparkles size={13} /> Natural Language Civic Assistant
          </span>
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>AI Volunteer Assistant</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Ask natural questions to discover matching initiatives, explore skill pathways, or plan your civic schedule.
        </p>
      </div>

      {/* Suggested Prompt Chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {promptSuggestions.map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleSend(prompt)}
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '0.75rem', borderRadius: '9999px', backgroundColor: '#f1f5f9', border: '1px solid var(--border-light)' }}
          >
            "{prompt}"
          </button>
        ))}
      </div>

      {/* Chat Messages Container */}
      <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', height: '520px' }}>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', paddingRight: '0.5rem' }}>
          {messages.map((m, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                gap: '0.75rem',
                alignItems: 'flex-start',
                justifyContent: m.sender === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              {m.sender === 'assistant' && (
                <div style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--primary)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Bot size={18} />
                </div>
              )}

              <div style={{
                maxWidth: '75%',
                padding: '0.875rem 1rem',
                borderRadius: 'var(--radius-lg)',
                fontSize: '0.875rem',
                lineHeight: 1.6,
                backgroundColor: m.sender === 'user' ? 'var(--primary)' : 'var(--bg-subtle)',
                color: m.sender === 'user' ? '#ffffff' : 'var(--text-main)',
                borderBottomRightRadius: m.sender === 'user' ? '4px' : 'var(--radius-lg)',
                borderBottomLeftRadius: m.sender === 'assistant' ? '4px' : 'var(--radius-lg)',
                whiteSpace: 'pre-wrap'
              }}>
                {m.text}
                {m.provider && (
                  <div style={{ fontSize: '0.65rem', opacity: 0.7, marginTop: '4px', textAlign: 'right' }}>
                    Engine: {m.provider}
                  </div>
                )}
              </div>

              {m.sender === 'user' && (
                <div style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  backgroundColor: '#475569',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <User size={18} />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '8px', backgroundColor: 'var(--primary)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={18} />
              </div>
              <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-lg)', fontSize: '0.85rem' }}>
                Thinking and analyzing requirements...
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}
        >
          <input
            type="text"
            className="input"
            placeholder="Type your question or request..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={loading || !input.trim()} className="btn btn-primary">
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
