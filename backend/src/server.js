const express = require('express');
const app = express()
const http = require("http")
const path = require("path");
const server = http.createServer(app);
const { Server } = require("socket.io")
const fs = require("fs")
const io = new Server(server);
const Intentspath=path.join(__dirname,"data","intents.json") // import the intents path
const intents = JSON.parse(fs.readFileSync(Intentspath, "utf-8")) // import the intents
const {normalize, intentID, bestIntent} = require("./IntentMatcher"); // import the functions defined in the intent matcher

// it is an array which stores responses so that we don't output the same one every time we hit 'another questions' intent.
const alreadyVisitedResponses = [
    "We've already covered that! Type 'another' to explore a different topic.",
    "You asked about that earlier! Want to pick a new topic instead?",
    "Already been there! Type 'another' to keep going.",
    "We went through that one already — anything else you'd like to know?"
];

let alreadyVisitedCount = 0;

// stores sessions for each socket/user.
const sessions= new Map()
function getSession(socketID){
    if (!sessions.has(socketID)){
        sessions.set(socketID,{
            stage:"start", // default stage
            context : {},
            fallbackCount : 0,
            responseCount : {}, // counts the number of responses given
            visitedTopics : new Set() // stores the visited topics
        })
    }
    return sessions.get(socketID)
}
// function which returns the desired response for an intent.
// NOTE: only the 'another question' intent has the property 'responses' others have  property 'response'
function getResponses(intent,session){
    if (intent.responses){ // if intent has property 'responses' which corresponds to the 'another question' intent
        let count // variable which stores number of times 'another question' intent was used
        if (session.responseCount[intent.id] === undefined){
            count = 0 // intitialize count to 0 at the start
        }
        else {
            count = session.responseCount[intent.id]
        }

        let variant = intent.responses // array which stores arrays of responses of the 'another question' intent

        let index // index which increments every time the 'another question' id is triggered
        if (count >= variant.length){
            index = variant.length - 1 // if the count is more than the number of responses in the 'another question' intent we use the last response.
        }
        else {
            index = count
        }
        let chosen = variant[index] // chose the response corresponding to the id
        session.responseCount[intent.id] = count + 1 // increment the id so that we get a new response every time we hit the 'another question' intent
        return chosen.join(" ")
    }
    return intent.response.join(" "); // if not 'another question' then return the response to the regular intents
}

io.on("connection", (socket) => { // socket connection
    console.log(`connected ${socket.id}`);

    socket.on("disconnect", (reason) => { // socket disconnection
        console.log(`disconnect ${socket.id} due to ${reason}`);  // print the reason of disconnection on the console
    });

    socket.on("question", (data) => {
        console.log("received question:", data); // print the question from the frontend on the console
        const session=getSession(socket.id) // store session per socket
        if (data ==="reset"){ // reset the backend context as a result of pressing the reset button on the frontend
            sessions.set(socket.id,{
                stage:"start",
                context : {},
                fallbackCount : 0,
                responseCount : {},
                visitedTopics : new Set()
            })
            return
        }
        let intent = bestIntent(normalize(data),session.stage)
        if ( intent && session.visitedTopics.has(intent.id) ){ // we check if this intent has been visited before.
            const msg = alreadyVisitedResponses[alreadyVisitedCount]
            alreadyVisitedCount++
            socket.emit("answer", msg)
            return
        }
        if (intent){
            session.visitedTopics.add(intent.id)
        }
        if(!intent) { // we find no matching intent
            session.fallbackCount++ // increment the fallback count
            let fallbackType = ""
            if (session.fallbackCount > 2) { // trigger hard fallback
                fallbackType = "hard_fallback"
                intent = intentID(fallbackType)
            } else {
                fallbackType = "soft_fallback" // trigger soft fallback
                intent = intentID(fallbackType)
            }
        }
        else{
            session.fallbackCount=0
        }
        if (intent.context_updates) {
            session.context = {...session.context, ...intent.context_updates}; // update the context
            console.log(`Updated context for ${socket.id}:`,session.context); // log the context
        }
        session.stage=intent.next_stage ? intent.next_stage: session.stage
        const answer = getResponses(intent, session) // getting the appropriate response
        socket.emit("answer",answer) // emit the response over the socket
    });
});

server.listen(5000, () => {
    console.log("server started at port 5000");
});