import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Copy, Check, Sparkles, Bot, User } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import ReactMarkdown from 'react-markdown';
import './AIChat.css';

const AIChat = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedModel, setSelectedModel] = useState('nvidia/nemotron-nano-12b-v2-vl:free');
  const [loading, setLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);
  const messagesEndRef = useRef(null);
  const apiHistoryRef = useRef([]);
  const OPENROUTER_API_KEY = 'YOUR_OPENROUTER_API_KEY'; // Replace with your actual OpenRouter API key
  const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

  const models = [
    {
      id: 'nvidia/nemotron-nano-12b-v2-vl:free',
      name: 'NVIDIA Nemotron Nano 12B 2 VL (OpenRouter)',
      description: 'Reasoning-enabled prenatal assistant',
      icon: '🤖'
    }
  ];

  const pregnancySuggestions = [
    'What foods should I avoid during pregnancy?',
    'Is it safe to exercise in the third trimester?',
    'What are early signs of high-risk pregnancy?',
    'How much weight gain is normal by trimester?',
    'Which prenatal vitamins are important and why?',
    'What should I pack in my hospital bag?',
    'How can I reduce back pain during pregnancy?',
    'When should I call my doctor about cramps or bleeding?'
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatAssistantContent = (content) => {
    if (!content) return '';
    if (typeof content === 'string') return content;
    if (Array.isArray(content)) {
      return content
        .map((part) => {
          if (typeof part === 'string') return part;
          if (part?.text) return part.text;
          if (part?.content) return part.content;
          return '';
        })
        .join('\n')
        .trim();
    }
    if (content?.text) return content.text;
    return '';
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || loading) return;

    const userMessage = {
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      // Seed system prompt once to constrain domain & structure
      if (apiHistoryRef.current.length === 0) {
        apiHistoryRef.current.push({
          role: 'system',
          content:
            'You are SafePreg, a calm, professional pregnancy-care assistant. ' +
            'You ONLY answer questions related to pregnancy, prenatal health, fetal development, labor preparation, and postpartum basics. ' +
            'If the user asks about anything outside pregnancy, politely say you can only answer pregnancy questions and suggest a related angle instead. ' +
            'Always keep answers clear and structured using markdown sections in this order: ' +
            '1) **Short answer** (2–3 sentences), 2) **Details** (bullets or short paragraphs), 3) **Action points** (what the user can do now), 4) **When to contact a doctor** (specific red-flag symptoms). ' +
            'Avoid giving definitive diagnoses; emphasise that this is not a substitute for medical care.'
        });
      }

      const updatedHistory = [
        ...apiHistoryRef.current,
        { role: 'user', content: inputMessage }
      ];
      apiHistoryRef.current = updatedHistory;

      const response = await fetch(OPENROUTER_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: apiHistoryRef.current,
          reasoning: { enabled: true }
        })
      });

      const data = await response.json();

      if (response.ok && data?.choices?.length) {
        const messagePayload = data.choices[0].message || {};
        const assistantContent = formatAssistantContent(messagePayload.content);
        const reasoningDetails = messagePayload.reasoning_details;

        const apiAssistantMessage = {
          role: 'assistant',
          content: assistantContent
        };
        if (reasoningDetails) {
          apiAssistantMessage.reasoning_details = reasoningDetails;
        }
        apiHistoryRef.current = [...apiHistoryRef.current, apiAssistantMessage];

        const aiMessage = {
          role: 'assistant',
          content: assistantContent,
          model: models.find(m => m.id === selectedModel)?.name || 'Nemotron Nano 12B',
          timestamp: new Date().toISOString(),
          reasoning_details: reasoningDetails
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        throw new Error(data?.error || 'Failed to get AI response');
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = {
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error.message}. Please try again.`,
        isError: true,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const copyToClipboard = (code, index) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(index);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const CodeBlock = ({ language, value, index }) => {
    return (
      <div className="code-block-wrapper">
        <div className="code-block-header">
          <span className="code-language">{language || 'code'}</span>
          <button
            className="copy-button"
            onClick={() => copyToClipboard(value, index)}
          >
            {copiedCode === index ? (
              <>
                <Check size={16} />
                Copied!
              </>
            ) : (
              <>
                <Copy size={16} />
                Copy
              </>
            )}
          </button>
        </div>
        <SyntaxHighlighter
          language={language || 'javascript'}
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            borderRadius: '0 0 8px 8px',
            fontSize: '14px'
          }}
        >
          {value}
        </SyntaxHighlighter>
      </div>
    );
  };

  const MessageContent = ({ content }) => {
    return (
      <ReactMarkdown
        components={{
          code({ node, inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const codeString = String(children).replace(/\n$/, '');
            const codeIndex = `${Date.now()}-${Math.random()}`;

            return !inline && match ? (
              <CodeBlock
                language={match[1]}
                value={codeString}
                index={codeIndex}
              />
            ) : (
              <code className="inline-code" {...props}>
                {children}
              </code>
            );
          },
          p({ children }) {
            return <p className="message-paragraph">{children}</p>;
          },
          ul({ children }) {
            return <ul className="message-list">{children}</ul>;
          },
          ol({ children }) {
            return <ol className="message-list ordered">{children}</ol>;
          },
          li({ children }) {
            return <li className="message-list-item">{children}</li>;
          },
          h1({ children }) {
            return <h1 className="message-heading h1">{children}</h1>;
          },
          h2({ children }) {
            return <h2 className="message-heading h2">{children}</h2>;
          },
          h3({ children }) {
            return <h3 className="message-heading h3">{children}</h3>;
          },
          blockquote({ children }) {
            return <blockquote className="message-quote">{children}</blockquote>;
          },
          a({ href, children }) {
            return (
              <a href={href} target="_blank" rel="noopener noreferrer" className="message-link">
                {children}
              </a>
            );
          }
        }}
      >
        {content}
      </ReactMarkdown>
    );
  };

  const clearChat = () => {
    setMessages([]);
    apiHistoryRef.current = [];
  };

  return (
    <div className="ai-chat-container">
      <div className="ai-chat-header">
        <div className="header-left">
          <Sparkles size={28} className="header-icon" />
          <div>
            <h1>AI Assistant</h1>
            <p>Pregnancy-only assistant · NVIDIA Nemotron via OpenRouter</p>
          </div>
        </div>
        <div className="header-right">
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="model-selector"
          >
            {models.map(model => (
              <option key={model.id} value={model.id}>
                {model.icon} {model.name}
              </option>
            ))}
          </select>
          {messages.length > 0 && (
            <button onClick={clearChat} className="clear-button">
              Clear Chat
            </button>
          )}
        </div>
      </div>

      <div className="ai-chat-messages">
        {messages.length === 0 ? (
          <div className="empty-state">
            <Bot size={64} className="empty-icon" />
            <h2>Start a conversation</h2>
            <p>Ask about pregnancy health, fetal development, nutrition, and care.</p>
            <div className="suggestion-chips">
              <button onClick={() => setInputMessage('What are healthy foods during pregnancy?')}>
                Pregnancy nutrition tips
              </button>
              <button onClick={() => setInputMessage('How much water should I drink each trimester?')}>
                Hydration guidance
              </button>
              <button onClick={() => setInputMessage('When should I contact a doctor about cramps?')}>
                Red flags & doctor visit
              </button>
            </div>
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              className={`message ${message.role} ${message.isError ? 'error' : ''}`}
            >
              <div className="message-avatar">
                {message.role === 'user' ? (
                  <User size={20} />
                ) : (
                  <Bot size={20} />
                )}
              </div>
              <div className="message-content">
                <div className="message-header">
                  <span className="message-role">
                    {message.role === 'user' ? 'You' : models.find(m => m.id === message.model)?.name || 'AI Assistant'}
                  </span>
                  <span className="message-time">
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <div className="message-text">
                  <MessageContent content={message.content} />
                </div>
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="message assistant loading">
            <div className="message-avatar">
              <Bot size={20} />
            </div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="ai-chat-input">
        <div className="input-wrapper">
          <textarea
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything... (Shift+Enter for new line)"
            rows={1}
            disabled={loading}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || loading}
            className="send-button"
          >
            <Send size={20} />
          </button>
        </div>
        <div className="suggestion-row">
          {pregnancySuggestions
            .filter((q) =>
              inputMessage
                ? q.toLowerCase().includes(inputMessage.toLowerCase())
                : true
            )
            .slice(0, 4)
            .map((q) => (
              <button
                key={q}
                type="button"
                className="suggestion-chip"
                onClick={() => setInputMessage(q)}
              >
                <MessageSquare size={14} />
                <span>{q}</span>
              </button>
            ))}
        </div>
        <div className="input-footer">
          <span className="model-badge">
            {models.find(m => m.id === selectedModel)?.icon} {models.find(m => m.id === selectedModel)?.name}
          </span>
          <span className="input-hint">
            Press Enter to send, Shift+Enter for new line
          </span>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
