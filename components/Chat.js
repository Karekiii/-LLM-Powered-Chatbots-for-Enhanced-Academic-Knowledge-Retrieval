// chat.js
import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { materialDark, materialLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import { FiSend, FiSun, FiMoon, FiAlertCircle } from "react-icons/fi";
import "./Chat.css";

function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [darkTheme, setDarkTheme] = useState(true);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input, timestamp: new Date() };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setInput("");
    setIsTyping(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: input }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to get response");
      }

      setMessages((prevMessages) => [
        ...prevMessages,
        {
          sender: "bot",
          text: data.response,
          timestamp: new Date(),
        },
      ]);
    } catch (error) {
      console.error("API Error:", error);
      setError(error.message || "Sorry, there was an error processing your request");
    } finally {
      setIsTyping(false);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`chat-app ${darkTheme ? "dark" : "light"}`}>
      <div className="chat-header">
        <div>
          <h2>Chatbot Assistant</h2>
          <p>Your virtual assistant for Al Akhawayn University</p>
        </div>
        <button 
          className="theme-toggle"
          onClick={() => setDarkTheme(!darkTheme)}
          aria-label="Toggle theme"
        >
          {darkTheme ? <FiSun size={20} /> : <FiMoon size={20} />}
        </button>
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="empty-state">
            <h3>Hello, I'm your AUI Chatbot Assistant!</h3>
            <p>I can help with academic programs, admissions, and campus services.</p>
          </div>
        )}

        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender}`}>
            <div className="message-content">
              <div className="message-header">
                <span className="sender">
                  {msg.sender === "user" ? "You" : "AI Assistant"}
                </span>
                <span className="timestamp">
                  {formatTime(new Date(msg.timestamp))}
                </span>
              </div>
              <div className="message-text">
                <ReactMarkdown
                  children={msg.text}
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ node, inline, className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || "");
                      return !inline && match ? (
                        <SyntaxHighlighter
                          children={String(children).replace(/\n$/, "")}
                          style={darkTheme ? materialDark : materialLight}
                          language={match[1]}
                          PreTag="div"
                          {...props}
                        />
                      ) : (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    },
                  }}
                />
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="message bot">
            <div className="message-content">
              <div className="message-header">
                <span className="sender">AI Assistant</span>
              </div>
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="error-message">
            <FiAlertCircle className="error-icon" />
            {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type your message here..."
          aria-label="Type your message"
        />
        <button 
          className="send-button"
          onClick={sendMessage}
          disabled={isTyping || !input.trim()}
          aria-label="Send message"
        >
          <FiSend size={20} />
        </button>
      </div>
    </div>
  );
}

export default Chat;