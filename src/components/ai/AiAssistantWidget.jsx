import { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  X,
  Send,
  Trash2,
  Bot,
  User,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { aiAssistantService } from '../../services/aiAssistantService';
import { AiProductCard } from './AiProductCard';
import { AiComparisonMatrix } from './AiComparisonMatrix';
import { AiProductDetailCard } from './AiProductDetailCard';
import { AiRecommendationGroup } from './AiRecommendationGroup';

function buildMessage({ role, content, type = 'text', metadata = null }) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    conversation_id: 1,
    role,
    content,
    type,
    metadata,
    created_at: new Date().toISOString(),
  };
}

const QUICK_PROMPTS = [
  { label: 'Phones under ₹70,000', query: 'Find phones under ₹70,000' },
  { label: 'Compare iPhone 15 vs Galaxy S24', query: 'Compare iPhone 15 vs Samsung Galaxy S24' },
  { label: 'MacBook Air M3 specs', query: 'Tell me about MacBook Air M3 specs' },
  { label: 'Accessories for Sony Headphones', query: 'Accessories for Sony WH-1000XM5' },
];

export const AiAssistantWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const messagesEndRef = useRef(null);

  // Initialize messages on mount (sync with backend database if logged in)
  useEffect(() => {
    let isCancelled = false;

    async function initMessages() {
      const stored = aiAssistantService.getMessages();
      if (!isCancelled) {
        setMessages(stored);
      }

      const serverHistory = await aiAssistantService.fetchHistory();
      if (!isCancelled && serverHistory && serverHistory.length > 0) {
        setMessages(serverHistory);
      }
    }

    Promise.resolve().then(() => {
      initMessages();
    });

    // Listen for custom trigger to open assistant from anywhere (e.g. Header)
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('productx:open-ai-assistant', handleOpen);

    return () => {
      isCancelled = true;
      window.removeEventListener('productx:open-ai-assistant', handleOpen);
    };
  }, []);

  // Scroll to bottom whenever messages or thinking state updates
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isThinking, isOpen]);

  // Persist messages whenever updated
  useEffect(() => {
    if (messages.length > 0) {
      aiAssistantService.saveMessages(messages);
    }
  }, [messages]);

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputValue).trim();
    if (!text || isThinking) return;

    const userMessage = buildMessage({
      role: 'user',
      content: text,
    });

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsThinking(true);

    try {
      const response = await aiAssistantService.processUserMessage(text);
      const assistantMessage = buildMessage({
        role: 'assistant',
        content: response.content,
        type: response.type,
        metadata: response.metadata,
      });
      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      const errorMessage = buildMessage({
        role: 'assistant',
        content: 'I apologize, but I encountered an unexpected error processing that request. Please try asking again.',
      });
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleClearChat = async () => {
    await aiAssistantService.clearHistory();
    setMessages(aiAssistantService.getMessages());
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Helper to render basic markdown bold text cleanly
  const renderFormattedText = (content) => {
    if (!content) return null;
    const parts = content.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <>
      {/* ── Floating AI Trigger Button ────────────────────── */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer group"
          aria-label="Open AI Shopping Assistant"
        >
          <div className="relative">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
          </div>
          <span className="text-xs font-bold tracking-wide">
            Shopping Assistant
          </span>
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400"></span>
          </span>
        </button>
      )}

      {/* ── Floating AI Drawer / Popup ─────────────────────── */}
      {isOpen && (
        <div
          className={`fixed z-50 bg-white rounded-2xl shadow-2xl border border-slate-200/90 flex flex-col transition-all duration-200 overflow-hidden ${
            isExpanded
              ? 'inset-4 sm:inset-10 w-auto h-auto'
              : 'bottom-4 right-4 sm:bottom-6 sm:right-6 w-[calc(100vw-2rem)] sm:w-[440px] h-[640px] max-h-[88vh]'
          }`}
        >
          {/* Header */}
          <div className="p-3.5 bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 text-white flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white/15 backdrop-blur-xs flex items-center justify-center text-amber-300">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sm tracking-tight">ProductX AI</h3>
                  <span className="text-[9px] font-semibold bg-amber-400/20 text-amber-200 border border-amber-300/30 px-1.5 py-0.2 rounded-full uppercase">
                    Live
                  </span>
                </div>
                <p className="text-[10px] text-indigo-100">
                  Search, compare specs & companion gear
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {/* Expand / Minimize */}
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 text-indigo-200 hover:text-white rounded-lg hover:bg-white/10 transition cursor-pointer"
                title={isExpanded ? 'Minimize' : 'Expand'}
              >
                {isExpanded ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </button>

              {/* Clear Chat */}
              <button
                onClick={handleClearChat}
                className="p-1.5 text-indigo-200 hover:text-white rounded-lg hover:bg-white/10 transition cursor-pointer"
                title="Clear conversation"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-indigo-200 hover:text-white rounded-lg hover:bg-white/10 transition cursor-pointer"
                title="Close Assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Prompt Chips (Always accessible at top) */}
          <div className="bg-slate-50/90 border-b border-slate-200/80 px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
              Try:
            </span>
            {QUICK_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt.query)}
                disabled={isThinking}
                className="text-[11px] font-medium text-slate-700 bg-white hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 hover:border-indigo-200 rounded-full px-2.5 py-0.5 whitespace-nowrap transition cursor-pointer shadow-2xs shrink-0"
              >
                {prompt.label}
              </button>
            ))}
          </div>

          {/* Message Thread */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/40">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';

              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shrink-0 shadow-2xs mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div className={`max-w-[85%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
                    {/* Speech Bubble */}
                    <div
                      className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line shadow-2xs ${
                        isUser
                          ? 'bg-indigo-600 text-white rounded-br-xs'
                          : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs'
                      }`}
                    >
                      {renderFormattedText(msg.content)}
                    </div>

                    {/* Generative Interactive Widget Responses */}
                    {!isUser && msg.type === 'search_results' && msg.metadata?.products && (
                      <div className="mt-2.5 space-y-2 w-full">
                        {msg.metadata.products.map((prod) => (
                          <AiProductCard
                            key={prod.id}
                            product={prod}
                            onAskDetails={(p) => handleSendMessage(`Tell me about ${p.name} specs`)}
                          />
                        ))}
                      </div>
                    )}

                    {!isUser && msg.type === 'comparison' && msg.metadata && (
                      <div className="w-full">
                        <AiComparisonMatrix data={msg.metadata} />
                      </div>
                    )}

                    {!isUser && msg.type === 'product_detail' && msg.metadata?.product && (
                      <div className="w-full">
                        <AiProductDetailCard product={msg.metadata.product} />
                      </div>
                    )}

                    {!isUser && msg.type === 'recommendations' && msg.metadata && (
                      <div className="w-full">
                        <AiRecommendationGroup
                          targetProduct={msg.metadata.targetProduct}
                          items={msg.metadata.items}
                        />
                      </div>
                    )}

                    {/* Timestamp */}
                    <span className="text-[10px] text-slate-400 mt-1 px-1">
                      {new Date(msg.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {isUser && (
                    <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 shrink-0 shadow-2xs mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Thinking / Typing Animation Indicator */}
            {isThinking && (
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shrink-0 shadow-2xs">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="bg-white border border-slate-200/80 rounded-2xl rounded-tl-xs px-3.5 py-2.5 flex items-center gap-1.5 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-bounce"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-bounce [animation-delay:0.4s]"></span>
                  <span className="text-[11px] font-medium text-slate-500 ml-1">
                    Analyzing store catalog...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <div className="p-3 bg-white border-t border-slate-200/90">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about products, specs, comparisons..."
                disabled={isThinking}
                className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition text-slate-800 placeholder:text-slate-400"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={!inputValue.trim() || isThinking}
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white transition cursor-pointer shadow-2xs"
                title="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[10px] text-slate-400 text-center mt-1.5">
              Powered by ProductX Intelligent Store Engine
            </p>
          </div>
        </div>
      )}
    </>
  );
};
