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

  const handleReset = () => {
    setMessages([])
    setInputValue('')
  }

  const handleSend = () => {
    if (inputValue.trim()) {
      setMessages([...messages, { text: inputValue, sender: 'USER' }])
      setInputValue('')
    }
  }

  return (
    <div className="app-container">
      <h1>THD Chatbot</h1>
      
      <div className="chat-window">
        <MessageContainer />
        <MessageInput value={inputValue} onChange={setInputValue} />
        <SendButton onClick={handleSend} />
      </div>

      <div className="button-container">
        <ResetButton onReset={handleReset} socket={socket} />
        <ExportButton messages={messages} />
      </div>
    </div>
  )
}

export default App
