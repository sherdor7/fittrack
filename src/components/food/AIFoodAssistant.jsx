import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { uid } from '../../utils/calculations';

const SYSTEM_PROMPT = `You are a nutrition expert AI assistant built into FitTrack, a calorie tracking app. 
Your job is to help users identify the calorie and macro content of any food or meal they describe — including Uzbek, Central Asian, Middle Eastern, and any other cuisine.

When a user asks about a food or meal, respond with:
1. A brief description of the dish (1 sentence)
2. Estimated nutrition per typical serving in this EXACT JSON format at the end of your response:

<nutrition>
{
  "name": "Food name",
  "serving": "1 bowl (350g)",
  "cal": 420,
  "protein": 18,
  "carbs": 52,
  "fat": 14,
  "icon": "🍲"
}
</nutrition>

Rules:
- Always include the <nutrition> JSON block at the end
- Be realistic with portion sizes (typical serving)
- For Uzbek dishes: moshkichir, plov, shurpa, lagman, manti, samsa, norin, chuchvara, etc. — you know these well
- Use a relevant emoji for the icon
- Keep your text response short (2-4 sentences max)
- If asked something not food-related, politely redirect to food topics
- Always be encouraging about their health journey`;

export default function AIFoodAssistant({ showToast, onAddFood }) {
  const { state } = useApp();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Hi! I'm your AI nutrition assistant 🤖\n\nAsk me about any food — Uzbek dishes like **moshkichir**, **plov**, **shurpa**, or anything else. I'll tell you the calories and macros, and you can add it directly to your meal log!",
      nutrition: null,
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  function parseNutrition(text) {
    try {
      const match = text.match(/<nutrition>([\s\S]*?)<\/nutrition>/);
      if (!match) return null;
      return JSON.parse(match[1].trim());
    } catch {
      return null;
    }
  }

  function cleanText(text) {
    return text.replace(/<nutrition>[\s\S]*?<\/nutrition>/g, '').trim();
  }

  async function sendMessage() {
    const q = input.trim();
    if (!q || loading) return;

    const userMsg = { role: 'user', text: q, nutrition: null };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      // Build conversation history for API
      const apiMessages = newMessages
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .map(m => ({
          role: m.role,
          content: m.role === 'assistant'
            ? cleanText(m.text) + (m.nutrition ? `\n<nutrition>${JSON.stringify(m.nutrition)}</nutrition>` : '')
            : m.text,
        }));

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: apiMessages,
        }),
      });

      const data = await response.json();
      const raw = data.content?.[0]?.text || "Sorry, I couldn't get a response. Please try again.";
      const nutrition = parseNutrition(raw);
      const text = cleanText(raw);

      setMessages(prev => [...prev, { role: 'assistant', text, nutrition }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: "Sorry, something went wrong. Please check your connection and try again.",
        nutrition: null,
      }]);
    } finally {
      setLoading(false);
    }
  }

  function handleAddFood(nutrition, meal = 'snacks') {
    onAddFood({
      id: uid(),
      name: nutrition.name,
      cal: nutrition.cal,
      protein: nutrition.protein,
      carbs: nutrition.carbs,
      fat: nutrition.fat,
      icon: nutrition.icon || '🍽️',
    }, meal);
    showToast(`${nutrition.icon} ${nutrition.name} added to ${meal}!`);
  }

  const SUGGESTIONS = [
    'Moshkichir (1 bowl)',
    'Plov (1 plate)',
    'Shurpa soup',
    'Manti (5 pieces)',
    'Lagman noodles',
    'Samsa (1 piece)',
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto', padding: '0 0 12px',
        display: 'flex', flexDirection: 'column', gap: 12,
      }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
          }}>
            {/* Bubble */}
            <div style={{
              maxWidth: '85%',
              background: msg.role === 'user'
                ? 'linear-gradient(135deg, var(--accent), var(--accent2))'
                : 'var(--bg3)',
              color: msg.role === 'user' ? '#080b0f' : 'var(--text)',
              borderRadius: msg.role === 'user'
                ? '16px 16px 4px 16px'
                : '16px 16px 16px 4px',
              padding: '12px 14px',
              fontSize: 14,
              lineHeight: 1.6,
              border: msg.role === 'assistant' ? '1px solid var(--border)' : 'none',
            }}>
              {/* Render bold markdown */}
              <div dangerouslySetInnerHTML={{
                __html: msg.text
                  .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                  .replace(/\n/g, '<br/>')
              }} />
            </div>

            {/* Nutrition card */}
            {msg.nutrition && (
              <div style={{
                maxWidth: '85%',
                marginTop: 8,
                background: 'var(--bg2)',
                border: '1px solid rgba(0,229,160,0.25)',
                borderRadius: 14,
                overflow: 'hidden',
              }}>
                {/* Header */}
                <div style={{
                  background: 'linear-gradient(135deg, rgba(0,229,160,0.1), rgba(0,196,255,0.08))',
                  padding: '10px 14px',
                  display: 'flex', alignItems: 'center', gap: 8,
                  borderBottom: '1px solid var(--border)',
                }}>
                  <span style={{ fontSize: 22 }}>{msg.nutrition.icon}</span>
                  <div>
                    <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 14 }}>
                      {msg.nutrition.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text2)' }}>
                      {msg.nutrition.serving}
                    </div>
                  </div>
                  <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                    <div style={{
                      fontFamily: 'var(--font-head)', fontSize: 20, fontWeight: 800,
                      color: 'var(--accent)',
                    }}>
                      {msg.nutrition.cal}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text3)' }}>kcal</div>
                  </div>
                </div>

                {/* Macros */}
                <div style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
                  padding: '10px 14px', gap: 8,
                  borderBottom: '1px solid var(--border)',
                }}>
                  {[
                    { label: 'Protein', val: msg.nutrition.protein, color: 'var(--purple)' },
                    { label: 'Carbs',   val: msg.nutrition.carbs,   color: 'var(--accent2)' },
                    { label: 'Fat',     val: msg.nutrition.fat,     color: 'var(--amber)' },
                  ].map(m => (
                    <div key={m.label} style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 2 }}>
                        {m.label}
                      </div>
                      <div style={{ fontWeight: 700, color: m.color, fontSize: 14 }}>
                        {m.val}g
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add buttons */}
                <div style={{ padding: '10px 14px' }}>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8 }}>
                    Add to meal:
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {['breakfast', 'lunch', 'dinner', 'snacks'].map(meal => (
                      <button
                        key={meal}
                        onClick={() => handleAddFood(msg.nutrition, meal)}
                        style={{
                          padding: '5px 12px',
                          background: 'var(--bg4)',
                          border: '1px solid var(--border2)',
                          borderRadius: 20,
                          color: 'var(--text)',
                          fontSize: 12,
                          fontWeight: 500,
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          fontFamily: 'var(--font-body)',
                        }}
                        onMouseEnter={e => {
                          e.target.style.background = 'rgba(0,229,160,0.12)';
                          e.target.style.borderColor = 'var(--accent)';
                          e.target.style.color = 'var(--accent)';
                        }}
                        onMouseLeave={e => {
                          e.target.style.background = 'var(--bg4)';
                          e.target.style.borderColor = 'var(--border2)';
                          e.target.style.color = 'var(--text)';
                        }}
                      >
                        {meal.charAt(0).toUpperCase() + meal.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Loading bubble */}
        {loading && (
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <div style={{
              background: 'var(--bg3)',
              border: '1px solid var(--border)',
              borderRadius: '16px 16px 16px 4px',
              padding: '14px 18px',
              display: 'flex', gap: 5, alignItems: 'center',
            }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 7, height: 7, borderRadius: '50%',
                  background: 'var(--accent)',
                  animation: 'bounce 1.2s infinite',
                  animationDelay: `${i * 0.2}s`,
                }} />
              ))}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Suggestions (only show at start) */}
      {messages.length === 1 && (
        <div style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            Try asking about:
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {SUGGESTIONS.map(s => (
              <div
                key={s}
                className="pill"
                onClick={() => { setInput(s); }}
                style={{ fontSize: 12 }}
              >
                {s}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div style={{ display: 'flex', gap: 8, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
        <input
          className="input-field"
          style={{ flex: 1, fontSize: 14 }}
          placeholder="Ask about any food or meal…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          disabled={loading}
        />
        <button
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          style={{
            width: 44, height: 44, borderRadius: 'var(--radius-sm)',
            background: input.trim() && !loading ? 'var(--accent)' : 'var(--bg4)',
            border: 'none', cursor: input.trim() && !loading ? 'pointer' : 'default',
            fontSize: 18, transition: 'all 0.2s', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {loading ? '⏳' : '↑'}
        </button>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}
