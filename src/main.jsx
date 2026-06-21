import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import ResetButton from './components/ResetButton';
import ExportButton from './components/ExportButton';

function MainApp() {
    const [messages, setMessages] = React.useState([]);

    return (
        <div>
            <h1>Main App</h1>
            <p>{messages.join(', ')}</p>
            <ResetButton onReset={() => setMessages([])} />
            <ExportButton messages={messages} />
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<MainApp />);