import React from 'react';

function MessageInput({ value, onChange, onSubmit}) {
  const handleKeyDown = (e) => {

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit(e);
    }
  };  
  return (
    <textarea
      type="text"
      className="message-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      placeholder="Type a message..."
    />
  );
}

export default MessageInput;