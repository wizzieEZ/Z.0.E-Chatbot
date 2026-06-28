import { useState, useEffect, useRef } from 'react'
import './App.css'
import MessageContainer from './MessageContainer'
import MessageInput from './MessageInput'
import SendButton from './SendButton'
import ResetButton from './ResetButton'
import ExportButton from './ExportButton'

function App() {
  const [messages, setMessages] = useState([
    {
      text: 'Hello! How can I help you today?',
      sender: 'BOT',
      timestamp: new Date().toLocaleTimeString()
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [socket, setSocket] = useState(null)
  const [typingStatus, setTypingStatus] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typingStatus])

  const handleReset = () => {
    setMessages([
      {
        text: 'Hello! How can I help you today?',
        sender: 'BOT',
        timestamp: new Date().toLocaleTimeString()
      }
    ])
    setInputValue('')
    setTypingStatus('')
    if (socket) {
      socket.emit('reset')
    }
  }

  const handleSend = (e) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    const userMessage = {
      text: inputValue.trim(),
      sender: 'USER',
      timestamp: new Date().toLocaleTimeString()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
  }

  return (
    <div className="main">
      <div className="name">
        <ResetButton onReset={handleReset} socket={socket} />
        <input
          type="text"
          className="name-input"
          value="BOT🤖"
          maxLength="20"
          readOnly
        />
        <ExportButton messages={messages} />
      </div>

      <MessageContainer messages={messages} typingStatus={typingStatus} />
      <div ref={messagesEndRef} />

      <form className="message-form" onSubmit={handleSend}>
        <MessageInput value={inputValue} onChange={setInputValue} />
        <div className="v-divider"></div>
        <SendButton />
      </form>
    </div>
  )
}

export default App