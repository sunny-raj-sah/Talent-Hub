 
import { useEffect, useRef } from "react";

import AIMessageContent from "./AIMessageContent";

import "../../styles/ai-chat-interface.css";

const AIChatInterface = ({
  assistantName,
  description,
  headerContent,
  messages = [],
  input,
  onInputChange,
  onSend,
  onClear,
  isLoading = false,
  error = null,
  suggestions = [],
  onSuggestionClick,
  disabled = false,
  disabledMessage = "Select a job to start your conversation.",
}) => {
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!input.trim() || isLoading || disabled) {
      return;
    }

    onSend();
  };

  const handleKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      handleSubmit(event);
    }
  };

  // Keep the latest message visible.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isLoading]);

  // Adjust textarea height as the user types.
  const handleInputChange = (value) => {
    onInputChange(value);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        160
      )}px`;
    }
  };

  const handleSuggestion = (suggestion) => {
    if (isLoading || disabled) return;

    onSuggestionClick?.(suggestion);
  };

  return (
    <section className="ai-chat-interface">
      {/* Chat header */}
      <header className="ai-chat-header">
        <div className="ai-chat-assistant-info">
          <div className="ai-chat-avatar">
            <i
              className="bi bi-stars"
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">
            <h5 className="ai-chat-assistant-name">
              {assistantName}
            </h5>

            <p className="ai-chat-assistant-description">
              {description}
            </p>

            <span className="ai-chat-status">
              <span className="ai-chat-status-dot" />
              AI assistant
            </span>
          </div>
        </div>

        {/* Optional header content */}
        {headerContent && (
          <div className="ai-chat-header-content">
            {headerContent}
          </div>
        )}

        <button
          type="button"
          className="ai-chat-clear-button"
          onClick={onClear}
          disabled={
            disabled ||
            isLoading ||
            messages.length === 0
          }
          title="Clear current conversation"
          aria-label="Clear current conversation"
        >
          <i
            className="bi bi-trash3"
            aria-hidden="true"
          />
          <span>Clear chat</span>
        </button>
      </header>

      {/* Conversation area */}
      <div
        className="ai-chat-messages"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Conversation"
      >
        {disabled ? (
          <div className="ai-chat-empty-state">
            <div className="ai-chat-empty-icon">
              <i
                className="bi bi-briefcase"
                aria-hidden="true"
              />
            </div>

            <h5>Select a job first</h5>

            <p>{disabledMessage}</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="ai-chat-empty-state">
            <div className="ai-chat-empty-icon">
              <i
                className="bi bi-stars"
                aria-hidden="true"
              />
            </div>

            <h5>How can I help you today?</h5>

            <p>
              Ask a question about your selected job or
              choose a suggested prompt to get started.
            </p>

            {suggestions.length > 0 && (
              <div className="ai-chat-suggestions">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={`${suggestion}-${index}`}
                    type="button"
                    className="ai-chat-suggestion"
                    onClick={() => handleSuggestion(suggestion)}
                    disabled={isLoading}
                  >
                    <span>{suggestion}</span>

                    <i
                      className="bi bi-arrow-up-right"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="ai-chat-message-list">
            {messages.map((message, index) => {
              const isUser = message.role === "user";

              return (
                <article
                  key={message.id || `${message.role}-${index}`}
                  className={`ai-chat-message ${
                    isUser
                      ? "ai-chat-message-user"
                      : "ai-chat-message-assistant"
                  }`}
                >
                  {!isUser && (
                    <div className="ai-chat-message-avatar">
                      <i
                        className="bi bi-stars"
                        aria-hidden="true"
                      />
                    </div>
                  )}

                  <div className="ai-chat-message-content">
                    <div className="ai-chat-message-author">
                      {isUser ? "You" : assistantName}
                    </div>

                    {isUser ? (
                      <div className="ai-chat-user-text">
                        {message.content}
                      </div>
                    ) : (
                      <AIMessageContent
                        content={message.content}
                      />
                    )}
                  </div>
                </article>
              );
            })}

            {isLoading && (
              <div className="ai-chat-message ai-chat-message-assistant">
                <div className="ai-chat-message-avatar">
                  <i
                    className="bi bi-stars"
                    aria-hidden="true"
                  />
                </div>

                <div className="ai-chat-message-content">
                  <div className="ai-chat-message-author">
                    {assistantName}
                  </div>

                  <div className="ai-chat-thinking">
                    <span />
                    <span />
                    <span />
                    <small>Generating response...</small>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Error feedback */}
      {error && (
        <div className="ai-chat-error-area">
          <div
            className="ai-chat-error"
            role="alert"
          >
            <i
              className="bi bi-exclamation-circle"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Message composer */}
      <footer className="ai-chat-composer">
        <form onSubmit={handleSubmit}>
          <div className="ai-chat-input-box">
            <textarea
              ref={textareaRef}
              rows={1}
              className="ai-chat-textarea"
              placeholder={
                disabled
                  ? "Select a job to start..."
                  : "Message your AI assistant..."
              }
              value={input}
              onChange={(event) =>
                handleInputChange(event.target.value)
              }
              onKeyDown={handleKeyDown}
              disabled={disabled || isLoading}
              maxLength={2000}
              aria-label="Message your AI assistant"
            />

            <button
              type="submit"
              className="ai-chat-send-button"
              disabled={
                disabled ||
                isLoading ||
                !input.trim()
              }
              title="Send message"
              aria-label="Send message"
            >
              {isLoading ? (
                <span className="spinner-border spinner-border-sm" />
              ) : (
                <i
                  className="bi bi-arrow-up"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>

          <div className="ai-chat-composer-footer">
            <span>
              <i
                className="bi bi-keyboard me-1"
                aria-hidden="true"
              />
              Enter to send · Shift + Enter for a new line
            </span>

            <span>{input.length}/2000</span>
          </div>
        </form>
      </footer>
    </section>
  );
};

export default AIChatInterface;

