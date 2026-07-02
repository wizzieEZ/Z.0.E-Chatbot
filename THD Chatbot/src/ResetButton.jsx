function ResetButton({ onReset, socket }) {
    const handleReset = () => {
        if (socket) {
            socket.emit('reset');
        }
        if (onReset) {
            onReset();
        }
    };

    return (
        <button className="reset-button" onClick={handleReset}>
            Reset
        </button>
    );
}

export default ResetButton;