import { useState } from 'react'
import './App.css'
import MessageContainer from './components/MessageContainer'
import MessageInput from './components/MessageInput'
import SendButton from './components/SendButton'
import ResetButton from './components/ResetButton'
import ExportButton from './components/ExportButton'

function App() {
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [socket, setSocket] = useState(null)
  const [isBotTyping, setIsBotTyping] = useState(false)

  const handleReset = () => {
    setMessages([])
    setInputValue('')
  }

  const handleSend = (e) => {
    e.preventDefault()
    const trimmed = inputValue.trim()
    if (!trimmed) return

    const userMsg = {
      sender: 'USER',
      text: trimmed,
      timestamp: new Date().toLocaleString()
    }
    setMessages([...messages, userMsg])
    setInputValue('')
    }

  return (
    <div className="app-container">
      <h1>THD Chatbot</h1>
      
      <div className="chat-window">
        <MessageContainer messages={messages} typingStatus={isBotTyping ? 'Bot is typing...' : ''} />
        <form className="message-form" onSubmit={handleSend}>
          <MessageInput value={inputValue} onChange={setInputValue} />
          <div className="v-divider"></div>
          <SendButton onClick={handleSend} />
        </form>
      </div>

      <div className="button-container">
        <ResetButton onReset={handleReset} socket={socket} />
        <ExportButton messages={messages} />
      </div>
    </div>
  )
}

export default App