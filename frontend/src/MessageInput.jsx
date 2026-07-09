import React from 'react';

function MessageInput({ value, onChange, onSubmit}) {
  const handleKeyDown = (e) => {

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit(e);
    }

   const autoResize = (e) => {
    e.target.style.height = 'auto';
    e.target.style.height = e.target.scrollHeight + 'px';
  };
  };  

  return (
    <textarea
      type="text"
      className="message-input"
      value={value}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      placeholder="Type a message..."
    />
  );
}

export default MessageInput;