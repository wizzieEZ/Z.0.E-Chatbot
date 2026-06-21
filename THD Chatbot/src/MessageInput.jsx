import React from 'react';

function MessageInput({ value, onChange }) {
  return (
    <input
      type="text"
      className="message-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Type a message..."
    />
  );
}

export default MessageInput;