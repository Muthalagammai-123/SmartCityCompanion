import { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, X, Bot, User, Sparkles } from 'lucide-react';

const Chatbot = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! I'm your Smart City Assistant. I can help you with routes, accommodations, translations, and budget tips. How can I assist you today?",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const quickReplies = [
    "Find routes",
    "Accommodation options",
    "Translate text",
    "Budget tips"
  ];

  const getBotResponse = (userMessage) => {
    const msg = userMessage.toLowerCase();
    
    // Route-related queries
    if (msg.includes('route') || msg.includes('navigate') || msg.includes('direction') || msg.includes('how to get')) {
      return "I can help you find the best routes! Use our Route Navigator feature to search for metro, bus, or walking directions. Just enter your starting point and destination. Would you like me to guide you there?";
    }
    
    // Accommodation queries
    if (msg.includes('hotel') || msg.includes('accommodation') || msg.includes('stay') || msg.includes('pg') || msg.includes('room')) {
      return "Looking for a place to stay? Our Accommodation Finder can help you discover PGs, hotels, and rooms within your budget. You can filter by type, price, and location. Check out the 'Stay' section!";
    }
    
    // Translation queries
    if (msg.includes('translate') || msg.includes('language') || msg.includes('speak')) {
      return "Need help with language? Our Translator supports English to Tamil, Hindi, Marathi, Bengali, French, Kannada, and Telugu. It even has text-to-speech! Visit the 'Translate' section to try it out.";
    }
    
    // Budget queries
    if (msg.includes('budget') || msg.includes('expense') || msg.includes('money') || msg.includes('cost') || msg.includes('track')) {
      return "Managing your expenses is easy with our Budget Tracker! You can add expenses by category, view spending charts, and keep track of your daily costs. Head to the 'Budget' section to get started.";
    }
    
    // Greeting
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      return "Hello! Welcome to Smart City Companion. I'm here to make your urban experience seamless. What would you like to explore today?";
    }
    
    // Help
    if (msg.includes('help') || msg.includes('what can you do')) {
      return "I can assist you with:\n\n🗺️ Route Navigation - Find the best routes\n🏨 Accommodation - Discover places to stay\n🌐 Translation - Translate to 7+ languages\n💰 Budget Tracking - Manage your expenses\n\nJust ask me anything!";
    }
    
    // Default response
    return "I'm here to help with routes, accommodations, translations, and budgeting. Could you please be more specific about what you need? Or try one of the quick replies below!";
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    // Add user message
    const userMsg = {
      id: messages.length + 1,
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate bot typing and response
    setTimeout(() => {
      const botResponse = getBotResponse(inputMessage);
      const botMsg = {
        id: messages.length + 2,
        text: botResponse,
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1000);
  };

  const handleQuickReply = (reply) => {
    setInputMessage(reply);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      <style>{`
        .chatbot-container {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          padding-top: 6rem;
          padding-bottom: 2rem;
        }
        
        .chat-card {
          background: white;
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
          overflow: hidden;
          max-width: 900px;
          margin: 0 auto;
          height: calc(100vh - 10rem);
          display: flex;
          flex-direction: column;
        }
        
        .chat-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 15px;
        }
        
        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          background: #f8f9fa;
        }
        
        .message {
          display: flex;
          margin-bottom: 20px;
          animation: slideIn 0.3s ease;
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .message.user {
          justify-content: flex-end;
        }
        
        .message-content {
          max-width: 70%;
          padding: 12px 18px;
          border-radius: 18px;
          word-wrap: break-word;
          white-space: pre-wrap;
        }
        
        .message.bot .message-content {
          background: white;
          color: #333;
          border-bottom-left-radius: 4px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
        
        .message.user .message-content {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-bottom-right-radius: 4px;
        }
        
        .message-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 10px;
          flex-shrink: 0;
        }
        
        .message.bot .message-avatar {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
        
        .message.user .message-avatar {
          background: #e0e0e0;
          color: #666;
        }
        
        .typing-indicator {
          display: flex;
          gap: 5px;
          padding: 10px;
        }
        
        .typing-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #999;
          animation: typing 1.4s infinite;
        }
        
        .typing-dot:nth-child(2) {
          animation-delay: 0.2s;
        }
        
        .typing-dot:nth-child(3) {
          animation-delay: 0.4s;
        }
        
        @keyframes typing {
          0%, 60%, 100% {
            transform: translateY(0);
          }
          30% {
            transform: translateY(-10px);
          }
        }
        
        .chat-input-area {
          padding: 20px;
          background: white;
          border-top: 1px solid #e0e0e0;
        }
        
        .quick-replies {
          display: flex;
          gap: 10px;
          margin-bottom: 15px;
          flex-wrap: wrap;
        }
        
        .quick-reply-btn {
          background: #f0f0f0;
          border: 2px solid #e0e0e0;
          border-radius: 20px;
          padding: 8px 16px;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .quick-reply-btn:hover {
          background: #667eea;
          color: white;
          border-color: #667eea;
        }
        
        .input-group {
          display: flex;
          gap: 10px;
        }
        
        .chat-input {
          flex: 1;
          border: 2px solid #e0e0e0;
          border-radius: 25px;
          padding: 12px 20px;
          font-size: 15px;
          outline: none;
          transition: border-color 0.3s ease;
        }
        
        .chat-input:focus {
          border-color: #667eea;
        }
        
        .send-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 50%;
          width: 50px;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.2s ease;
        }
        
        .send-btn:hover {
          transform: scale(1.1);
        }
        
        .send-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }
        
        .timestamp {
          font-size: 11px;
          color: #999;
          margin-top: 5px;
        }
      `}</style>

      <div className="chatbot-container">
        <div className="container">
          <div className="chat-card">
            {/* Header */}
            <div className="chat-header">
              <div className="message-avatar" style={{ background: 'white', color: '#667eea' }}>
                <Bot size={24} />
              </div>
              <div>
                <h4 className="mb-0 fw-bold">Smart City Assistant</h4>
                <small className="opacity-75">Always here to help</small>
              </div>
              <div className="ms-auto">
                <Sparkles size={24} />
              </div>
            </div>

            {/* Messages */}
            <div className="chat-messages">
              {messages.map((message) => (
                <div key={message.id} className={`message ${message.sender}`}>
                  {message.sender === 'bot' && (
                    <div className="message-avatar">
                      <Bot size={20} />
                    </div>
                  )}
                  <div>
                    <div className="message-content">
                      {message.text}
                    </div>
                    <div className={`timestamp ${message.sender === 'user' ? 'text-end' : ''}`}>
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  {message.sender === 'user' && (
                    <div className="message-avatar">
                      <User size={20} />
                    </div>
                  )}
                </div>
              ))}
              
              {isTyping && (
                <div className="message bot">
                  <div className="message-avatar">
                    <Bot size={20} />
                  </div>
                  <div className="message-content">
                    <div className="typing-indicator">
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="chat-input-area">
              <div className="quick-replies">
                {quickReplies.map((reply, index) => (
                  <button
                    key={index}
                    className="quick-reply-btn"
                    onClick={() => handleQuickReply(reply)}
                  >
                    {reply}
                  </button>
                ))}
              </div>
              
              <div className="input-group">
                <input
                  type="text"
                  className="chat-input"
                  placeholder="Type your message..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isTyping}
                />
                <button
                  className="send-btn"
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isTyping}
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Chatbot;
