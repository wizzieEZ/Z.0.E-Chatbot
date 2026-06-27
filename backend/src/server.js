const express = require('express');
const app = express();
const http = require("http")
const server = http.createServer(app);
const { Server } = require("socket.io")
const fs = require("fs");
const io = new Server(server);
const Intentspath=path.join(__dirname,"data","intents.json") // import the intents path
const intents = JSON.parse(fs.readFileSync(Intentspath, "utf-8")) // import the intents
import {normalize, intentScore, intentID, bestIntent} from "./IntentMatcher"; // import the functions defined in the intent matcher

// stores sessions for each socket/user.
const sessions= new Map()
function getSession(socketID){
    if (!sessions.has(socketID)){
        sessions.set(socketID,{
            stage:"start",
            context : {},
            fallbackCount : 0,
            responseCount : {}
        })
    }
    return sessions.get(socketID)
}
function getResponses(intent,session){
    if (intent.response){
        let count
        if (session.responseCount[intent.id] === undefined){
            count = 0
        }
        else {
            count = session.responseCount[intent.id]
        }

        let variant = intent.response

        let index
        if (count >= variant.length){
            index = variant.length - 1
        }
        else {
            index = count
        }
        let chosen = variant[index]
        return chosen.join(" ")
    }
    return intent.response.join(" ");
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
                fallbackCount : 0
            })
            let response="Okay let's start over,What is your preferred language to learn in – ‘English’ or ‘German’?" // start the conversation again
            socket.emit("answer",response)
            return
        }

    });
});

server.listen(5000, () => {
    console.log("server started at port 5000");
});