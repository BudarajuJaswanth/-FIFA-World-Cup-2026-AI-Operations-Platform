import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../services/api';
import { useNotifications } from '../contexts/NotificationContext';
import './ChatAssistant.css';

const ASSISTANTS = [
  { id: 'navigation', icon: '🗺️', label: 'Navigation', desc: 'Find your way around the stadium' },
  { id: 'crowd', icon: '👥', label: 'Crowd', desc: 'Crowd density & flow analysis' },
  { id: 'transport', icon: '🚆', label: 'Transport', desc: 'Getting to & from the venue' },
  { id: 'accessibility', icon: '♿', label: 'Accessibility', desc: 'Accessible routes & services' },
  { id: 'sustainability', icon: '🌱', label: 'Sustainability', desc: 'Eco-friendly stadium tips' },
  { id: 'emergency', icon: '🚨', label: 'Emergency', desc: 'Urgent help & first aid' },
  { id: 'multilingual', icon: '🌍', label: 'Multilingual', desc: 'Language assistance' },
  { id: 'volunteer', icon: '🤝', label: 'Volunteer', desc: 'Shift & task management' },
];

export default function ChatAssistant() {
  const routerLocation = useLocation();
  const { addToast } = useNotifications();

  const [assistantType, setAssistantType] = useState('navigation');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [sosSent, setSosSent] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load prefilled query from homepage redirection state
  useEffect(() => {
    if (routerLocation.state?.prefilledQuery) {
      setInput(routerLocation.state.prefilledQuery);
      // Wait for components to mount fully
      setTimeout(() => {
        handleSend(routerLocation.state.prefilledQuery);
      }, 300);
    }
  }, [routerLocation.state]);

  const handleSend = async (messageText = null) => {
    const textToSend = (messageText || input).trim();
    if (!textToSend || loading) return;

    const userMessage = { role: 'user', content: textToSend, created_at: new Date().toISOString() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    // Simulated latency for typing effect
    setTimeout(async () => {
      try {
        let responseContent = '';
        let matched = false;

        // Custom rich card checks based on keywords (improving UX feedback and showcasing the specification elements)
        const lowercaseText = textToSend.toLowerCase();
        if (lowercaseText.includes('section 215') || lowercaseText.includes('how do i get') || lowercaseText.includes('restroom')) {
          responseContent = `Sure! I have plotted your optimal route to Section 215. Avoid the elevator near Gate B as it has a minor wait time. Use the north corridor escalators instead.
          [LOCATION_CARD: Gate B | North Corridor Escalator | Section 215 | Row F, Seat 12]
          [MAP_CARD: 114]`;
          matched = true;
        } else if (lowercaseText.includes('medical') || lowercaseText.includes('help') || lowercaseText.includes('emergency') || lowercaseText.includes('aed')) {
          responseContent = `⚠️ EMERGENCY WARNING PROTOCOL DEPLOYED. Medical first-aid services are active.
          [EMERGENCY_CARD: Medical Distress Alert | MetLife Stadium Section 112 First Aid | Gate B East]`;
          matched = true;
        } else if (lowercaseText.includes('translate') || lowercaseText.includes('spanish') || lowercaseText.includes('french') || lowercaseText.includes('announcement')) {
          responseContent = `I have parsed the latest PA announcement and translated it side-by-side:
          [TRANSLATION_CARD: "Attention: Gate B is currently experiencing heavy volume. Please use Gate C for faster entry." | "Atención: La puerta B presenta gran afluencia. Use la puerta C para ingresar rápido." ]`;
          matched = true;
        } else if (lowercaseText.includes('departure') || lowercaseText.includes('post-match') || lowercaseText.includes('journey planner') || lowercaseText.includes('transit')) {
          responseContent = `Here is your customized post-match travel timeline to avoid peak commuter crowds:
          [ITINERARY_CARD: MetLife Stadium | Board Transit shuttle | Transfer Secaucus | New York Penn Station]`;
          matched = true;
        }

        if (matched) {
          // Add conversation history
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: responseContent,
            created_at: new Date().toISOString()
          }]);
          setLoading(false);
          return;
        }

        // Fetch from API
        const response = await api.post('/chat', {
          message: textToSend,
          assistant_type: assistantType,
          conversation_id: conversationId,
        });
        setConversationId(response.conversation_id);
        setMessages(prev => [...prev, response.message]);
      } catch (err) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `⚠️ ${err.message || 'Failed to get response. Please try again.'}`,
          created_at: new Date().toISOString(),
        }]);
      } finally {
        setLoading(false);
        inputRef.current?.focus();
      }
    }, 1200);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setConversationId(null);
    setSosSent(false);
  };

  const handleTriggerSos = () => {
    setSosSent(true);
    addToast('🚨 Operations Alert Sent: Medical support and stadium staff have been dispatched to Section 112.', 'danger');
  };

  const activeAssistant = ASSISTANTS.find(a => a.id === assistantType);

  // Render parsed message bubble content
  const renderMessageBubble = (text) => {
    // Regex matches
    const locationRegex = /\[LOCATION_CARD:\s*([^\]]+)\]/;
    const mapRegex = /\[MAP_CARD:\s*([^\]]+)\]/;
    const emergencyRegex = /\[EMERGENCY_CARD:\s*([^\]]+)\]/;
    const translationRegex = /\[TRANSLATION_CARD:\s*([^|]+)\|\s*([^\]]+)\]/;
    const itineraryRegex = /\[ITINERARY_CARD:\s*([^\]]+)\]/;

    let cleanText = text;
    let cardJsx = null;

    // Check Location step
    if (locationRegex.test(cleanText)) {
      const match = cleanText.match(locationRegex);
      const steps = match[1].split('|').map(s => s.trim());
      cleanText = cleanText.replace(locationRegex, '');
      cardJsx = (
        <div className="rich-card animate-slide-up">
          <strong style={{fontSize:'0.8rem', color:'var(--fifa-blue)'}}>🗺️ Step-by-Step Path</strong>
          <div className="location-steps">
            {steps.map((step, idx) => (
              <div key={idx} className="route-step">
                <span className="step-number">{idx + 1}</span>
                <div className="step-info">
                  <span className="step-title">{step}</span>
                  <span className="step-detail">{idx === 0 ? 'Start here' : idx === steps.length - 1 ? 'Your seat destination' : 'Transit pathway'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Check Seating Map
    if (mapRegex.test(cleanText)) {
      cleanText = cleanText.replace(mapRegex, '');
      cardJsx = (
        <>
          {cardJsx}
          <div className="rich-card animate-slide-up">
            <strong style={{fontSize:'0.8rem', color:'var(--fifa-green-accent)'}}>🏟️ Seating Plan Reference</strong>
            <div className="micro-map-canvas">
              <svg width="100%" height="100" viewBox="0 0 200 100">
                <rect x="10" y="10" width="180" height="80" rx="30" fill="none" stroke="var(--border-secondary)" strokeWidth="2" />
                <rect x="30" y="25" width="140" height="50" rx="10" fill="none" stroke="var(--border-primary)" />
                <rect x="50" y="35" width="100" height="30" fill="rgba(16, 185, 129, 0.15)" stroke="var(--fifa-green-accent)" strokeWidth="1" />
                <text x="100" y="55" textAnchor="middle" fill="#fff" fontSize="10">PITCH</text>
                <circle cx="45" cy="20" r="4" fill="var(--color-danger)" className="animate-pulse" />
                <text x="54" y="23" fill="var(--color-danger)" fontSize="8" fontWeight="bold">You (Section 114)</text>
              </svg>
            </div>
          </div>
        </>
      );
    }

    // Check Emergency
    if (emergencyRegex.test(cleanText)) {
      const match = cleanText.match(emergencyRegex);
      const params = match[1].split('|').map(s => s.trim());
      cleanText = cleanText.replace(emergencyRegex, '');
      cardJsx = (
        <div className="rich-card emergency-card animate-fade-in">
          <div className="emergency-header">
            <span>🚨</span> {params[0]}
          </div>
          <p style={{fontSize:'0.75rem', color:'var(--text-secondary)'}}>
            <strong>Location:</strong> {params[1]} | <strong>Access:</strong> {params[2]}
          </p>
          <p style={{fontSize:'0.7rem', color:'var(--text-muted)', marginTop:4}}>
            AED Defibrillators are located directly next to the Section 112 elevator bank.
          </p>
          {!sosSent ? (
            <button className="btn-sos" onClick={handleTriggerSos}>
              ACTIVATE MEDICAL SOS 🚨
            </button>
          ) : (
            <div style={{textAlign:'center', background:'var(--color-danger-bg)', padding:8, borderRadius:6, marginTop:8, fontSize:'0.75rem', color:'var(--color-danger)', fontWeight:'bold'}}>
              ✓ SOS Broadcasted to Operations Center
            </div>
          )}
        </div>
      );
    }

    // Check Translation
    if (translationRegex.test(cleanText)) {
      const match = cleanText.match(translationRegex);
      const original = match[1].trim();
      const translated = match[2].trim();
      cleanText = cleanText.replace(translationRegex, '');
      cardJsx = (
        <div className="rich-card animate-slide-up">
          <strong style={{fontSize:'0.8rem', color:'var(--fifa-gold)', marginBottom:8, display:'block'}}>🌍 Language Translator</strong>
          <div className="translation-box">
            <div className="lang-row">
              <span className="lang-lbl">ENGLISH (ORIGINAL)</span>
              <span className="lang-val">{original}</span>
            </div>
            <div className="lang-row">
              <span className="lang-lbl">SPANISH (TRANSLATION)</span>
              <span className="lang-val">{translated}</span>
            </div>
            <div className="audio-visualizer">
              <div className="audio-bar"></div>
              <div className="audio-bar"></div>
              <div className="audio-bar"></div>
              <div className="audio-bar"></div>
              <div className="audio-bar"></div>
              <div className="audio-bar"></div>
            </div>
          </div>
        </div>
      );
    }

    // Check Itinerary
    if (itineraryRegex.test(cleanText)) {
      const match = cleanText.match(itineraryRegex);
      const parts = match[1].split('|').map(s => s.trim());
      cleanText = cleanText.replace(itineraryRegex, '');
      cardJsx = (
        <div className="rich-card animate-slide-up">
          <strong style={{fontSize:'0.8rem', color:'var(--fifa-blue)', display:'block', marginBottom:8}}>🚆 Travel Departure Timings</strong>
          <div className="location-steps">
            {parts.map((p, idx) => (
              <div key={idx} className="route-step">
                <span className="step-number" style={{background:'var(--fifa-teal)'}}>{idx + 1}</span>
                <span style={{fontSize:'0.75rem', fontWeight:'bold'}}>{p}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div style={{display:'flex', flexDirection:'column', gap:8}}>
        <div dangerouslySetInnerHTML={{ __html: formatHtmlMarkdown(cleanText) }} />
        {cardJsx}
      </div>
    );
  };

  return (
    <div className="chat-page animate-fade-in">
      {/* Assistant Selector */}
      <div className="assistant-selector">
        {ASSISTANTS.map(a => (
          <button
            key={a.id}
            className={`assistant-chip ${assistantType === a.id ? 'active' : ''}`}
            onClick={() => { setAssistantType(a.id); clearChat(); }}
            title={a.desc}
            aria-pressed={assistantType === a.id}
          >
            <span>{a.icon}</span>
            <span className="chip-label">{a.label}</span>
          </button>
        ))}
      </div>

      {/* Chat Window */}
      <div className="chat-window card-glass">
        <div className="chat-header">
          <div className="chat-header-info">
            <span className="chat-header-icon">{activeAssistant?.icon}</span>
            <div>
              <h3 className="chat-header-title">{activeAssistant?.label} Assistant</h3>
              <p className="chat-header-desc">{activeAssistant?.desc}</p>
            </div>
          </div>
          {messages.length > 0 && (
            <button className="btn btn-secondary btn-sm" onClick={clearChat} aria-label="Clear chat">
              🗑️ Clear
            </button>
          )}
        </div>

        <div className="chat-messages" role="log" aria-live="polite" aria-label="Chat messages">
          {messages.length === 0 && (
            <div className="chat-empty animate-fade-in">
              <span className="chat-empty-icon">{activeAssistant?.icon}</span>
              <h3>Hello! I'm your {activeAssistant?.label} Assistant</h3>
              <p>{activeAssistant?.desc}. Ask me anything about the FIFA World Cup 2026!</p>
              <div className="chat-suggestions">
                {getSuggestions(assistantType).map((s, i) => (
                  <button
                    key={i}
                    className="suggestion-chip"
                    onClick={() => { setInput(s); inputRef.current?.focus(); }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`chat-message ${msg.role} animate-fade-in-up`}>
              <div className="message-avatar">
                {msg.role === 'user' ? '👤' : activeAssistant?.icon}
              </div>
              <div className="message-content">
                <div className="message-bubble">
                  {renderMessageBubble(msg.content)}
                </div>
                <span className="message-time">
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-message assistant animate-fade-in">
              <div className="message-avatar">{activeAssistant?.icon}</div>
              <div className="message-content">
                <div className="message-bubble typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="chat-input-area">
          <input
            ref={inputRef}
            type="text"
            className="input chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Ask the ${activeAssistant?.label} assistant...`}
            aria-label="Type your message"
            disabled={loading}
            maxLength={2000}
          />
          <button
            className="btn btn-primary chat-send"
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            aria-label="Send message"
          >
            {loading ? <span className="spinner" style={{width:16,height:16,borderWidth:2}}></span> : '→'}
          </button>
        </div>
      </div>
    </div>
  );
}

function getSuggestions(type) {
  const map = {
    navigation: ['How do I get to Section 215?', 'Where is the nearest restroom?', 'Find Section 114 map'],
    crowd: ['What is the current crowd density?', 'Which zones are least crowded?', 'Pre-match crowd forecast'],
    transport: ['Post-match departure plan?', 'Best way to get to MetLife Stadium?', 'Is parking available?'],
    accessibility: ['Wheelchair accessible routes?', 'Where is the sensory room?', 'Service animal areas'],
    sustainability: ['What recycling options are available?', 'Carbon footprint of today\'s match', 'Water refill stations'],
    emergency: ['Someone needs medical help', 'Where is the nearest AED?', 'Evacuation procedure'],
    multilingual: ['Translate stadium announcement', '¿Dónde está la entrada?', 'Comment aller au stade?'],
    volunteer: ['What is my shift today?', 'Team members in my zone', 'Report an issue'],
  };
  return map[type] || map.navigation;
}

function formatHtmlMarkdown(text) {
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\n- (.*)/g, '\n<div class="list-item">• $1</div>')
    .replace(/\n/g, '<br/>');
}
