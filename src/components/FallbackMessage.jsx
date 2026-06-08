function FallbackMessage({ type }) {
    if (type === 'soft') {
        return <div>Sorry, I didn't quite understand that. Could you try rephrasing?</div>;
    } else if (type === 'hard') {
        return <div>Sorry, I can't help you with that. Try asking something else.</div>;
    } else {
        return <div>Error: Unknown fallback type</div>;
    }
}

export default FallbackMessage;