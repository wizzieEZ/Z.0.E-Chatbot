import React from 'react';

function MessageContainer({ messages, typingStatus }) {
  return (
    <ul className = "message-container" id = "message-container">

      {messages.map((msg, index) => {

        const isBot = msg.sender === 'BOT';

        return (
          <li key = {index} className = {isBot ? "message-left" : "message-right"}>
            <p className = "message">
              {msg.text}
              <span>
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
    </ul>
  );
}

export default MessageContainer;
