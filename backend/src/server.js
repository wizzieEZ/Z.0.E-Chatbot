require('dotenv').config();
const {OpenAI}=require('openai')
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
})
const express = require('express')
const app = express()
const http = require("http")
const path = require("path")
const fs = require('fs')
const server = http.createServer(app)
const { Server } = require("socket.io")
const io = new Server(server)
const intentsData = fs.readFileSync(path.join(__dirname, 'data/intents.json'), 'utf8');

// this is a knowledge base that instructs the ai to read the intents file and answer from there.
const knowledge = `
You are ZOE, a student advisor for TH Deggendorf. 
Keep answers brief and always steer the conversation by asking a follow-up question.

CRITICAL RULE: You must only answer questions using the information provided in the JSON below. If a topic is not covered in this data, tell the user you dont know and offer to help with one of the main topics.

OFFICIAL INTENT DATA (JSON format):
${intentsData}
`

app.use(express.static(path.join(__dirname, "dist"))) // serving the frontend
app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"))
})
// stores sessions for each socket/user.
// NOTE : 'role' and 'content' are reserved by openai and not arbitrary variables
const sessions= new Map()
function getSession(socketID){
    if (!sessions.has(socketID)){
        sessions.set(socketID,{

            messages:[
                {
                    role:"system", // the AI has the role 'system'(this is reserved for openai and not just a made up thing
                    content: knowledge // storing the database
                }
            ],
        })

    }
    return sessions.get(socketID)
}

io.on("connection", (socket) => { // socket connection
    console.log(`connected ${socket.id}`)

    socket.on("disconnect", (reason) => { // socket disconnection
        console.log(`disconnect ${socket.id} due to ${reason}`)  // print the reason of disconnection on the console
    })

    socket.on("question", async (data) => {
       if(data === "reset"){
           sessions.delete(socket.id) // delete all the memory when reset is pressed
           return

       }
       const session = getSession(socket.id)
        session.messages.push({
            role:"user", // the user typing the questions
            content: data // the user's question
        })
        try{
           const wait = await openai.chat.completions.create({
               model:"gpt-5.4-mini",
               messages: session.messages // storing all the messages sent
           })
            const answer = wait.choices[0].message.content // AI answer
            session.messages.push({
                role:"assistant",
                content:answer
            })
            socket.emit("answer", answer)
        }
       catch(err){
           console.log(err)
           socket.emit("answer", "Sorry, I'm unable to answer right now. Please try again. ")
       }
    })
})

const PORT = process.env.PORT || 3000
server.listen(PORT ,() => {
    console.log(`server started at port ${PORT}`)
})