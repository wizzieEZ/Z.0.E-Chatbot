import React from 'react';
import './App.css';

function ChatWindow() {
  return (
    <div className="main">
      <div className="name">
        <input
          type="text"
          id="name-input"
          className="name-input"
          value="BOT🤖"
          maxLength="20"
        />
      </div>

      <ul className="message-container" id="message-container">
        <li className="message-left">
          <p className="message">
            Hello, what can I help you with?
            <span>BOT ⚫ 25 March 2026 10:40</span>
          </p>
        </li>

        <li className="message-right">
          <p className="message">
            Student question...
            <span>USER ⚫ 25 March 2026 10:40</span>
          </p>
        </li>

        <li className="message-feedback">
          <p className="feedback" id="feedback">
            User is typing a message
          </p>
        </li>
      </ul>

      <form className="message-form" id="message-form">
        <input
          type="text"
          name="message"
          id="message-input"
          className="message-input"
        />
        <div className="v-divider"></div>
        <button type="submit" className="send-button"></button>
      </form>
    </div>
  );
}

export default ChatWindow;