import React from 'react';

function MessageContainer({ messages, typingStatus, messagesEndRef }) {
  return (
    <ul className = "message-container" id = "message-container">

      {messages.map((msg, index) => {

        const isBot = msg.sender === 'BOT';

        return (
          <li key = {index} className = {isBot ? "message-left" : "message-right"}>
            <p className = "message">
              {msg.text.split('\n').map((line, i) => (
                <span key={i}>{line}<br/></span>
              ))}
              <span className="msg-timestamp">
                {msg.sender} ⚫ {msg.timestamp || 'Just now'}
              </span>
            </p>
          </li>
        );
      })}

      {typingStatus && (
        <li className = "message-feedback">
          <p className = "feedback" id = "feedback">
            {typingStatus}
          </p>
        </li>
      )}
      <div ref={messagesEndRef} />
    </ul>
  );
}

export default MessageContainer;
