import { useState, useEffect, useRef } from 'react'
import './App.css'
import io from 'socket.io-client'
import MessageContainer from './MessageContainer'
import MessageInput from './MessageInput'
import SendButton from './SendButton'
import ResetButton from './ResetButton'
import ExportButton from './ExportButton'

function App() {
  const [messages, setMessages] = useState([
    {
      text: 'Hello! How can I help you today? Type "hi" to start!',
      sender: 'BOT',
      timestamp: new Date().toLocaleTimeString()
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [socket, setSocket] = useState(null)
  const [typingStatus, setTypingStatus] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
  const newSocket = io()
  setSocket(newSocket)

  newSocket.on('connect', () => {
    console.log('Connected to backend')
  })

  newSocket.on('answer', (response) => {
    setMessages(prev => [...prev, {
      text: response,
      sender: 'BOT',
      timestamp: new Date().toLocaleTimeString()
    }])
    setTypingStatus('')
  })

  return () => newSocket.close()
}, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleReset = () => {
    setMessages([
      {
        text: 'Hello! How can I help you today? Type "hi" to start!',
        sender: 'BOT',
        timestamp: new Date().toLocaleTimeString()
      }
    ])
    setInputValue('')
    setTypingStatus('')
    if (socket) {
      socket.emit('question', 'reset')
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
    setTypingStatus('Bot is typing...')
  
    if (socket) {
    socket.emit('question', inputValue.trim())
    }
  
    setInputValue('')
  }

  return (
    <div className="background">
    <div className="main">
      <div className="name">
        <ResetButton onReset={handleReset} socket={socket} />
        <input
          type="text"
          className="name-input"
          value="Z.O.E"
          maxLength="20"
          readOnly
        />
        <ExportButton messages={messages} />
      </div>

      <MessageContainer messages={messages} typingStatus={typingStatus} messagesEndRef={messagesEndRef} />

      <form className="message-form" onSubmit={handleSend}>
        <MessageInput value={inputValue} onChange={setInputValue}  onSubmit={handleSend}/>
        <div className="v-divider"></div>
        <SendButton />
      </form>
    </div>
    </div>

  )
}

export default App