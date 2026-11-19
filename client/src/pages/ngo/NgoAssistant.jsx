import React, { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Bot, Send, Sparkles, User } from 'lucide-react';

export default function NgoAssistant() {
  const { user } = useAuth();

  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: `Hello ${user?.name || 'Coordinator'}! I am your AI NGO Operations Assistant. I can help draft professional opportunity descriptions, generate candidate interview questions, identify volunteer skill shortages, or advise on shift allocation.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const promptSuggestions = [
    'Draft a compelling description for an environmental tree planting drive.',
    'Generate 3 screening interview questions for a coding mentor role.',
    'How should we structure volunteer shifts to minimize no-shows?',
    'What skills are most in-demand for community literacy drives?',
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
          text: 'Apologies, I encountered an issue processing your operations request. Please try again.',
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
            <Sparkles size={13} /> NGO Operations & Drafting Co-pilot
          </span>
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>AI NGO Coordinator Assistant</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Accelerate volunteer recruitment, draft campaign requirements, and plan event milestones with generative AI.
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
                  backgroundColor: '#0d9488',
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
                backgroundColor: m.sender === 'user' ? '#0f766e' : 'var(--bg-subtle)',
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
              <div style={{ width: '34px', height: '34px', borderRadius: '8px', backgroundColor: '#0d9488', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={18} />
              </div>
              <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-lg)', fontSize: '0.85rem' }}>
                Drafting guidance for your campaign...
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
            placeholder="Type your operations query..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={loading || !input.trim()} className="btn btn-primary" style={{ backgroundColor: '#0f766e', borderColor: '#0f766e' }}>
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
