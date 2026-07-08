const express = require('express')
const app = express()
const http = require("http")
const path = require("path")
const server = http.createServer(app)
const { Server } = require("socket.io")
const fs = require("fs")
const io = new Server(server)
const intentPath=path.join(__dirname,"data","intents.json") // import the intents path
const intents = JSON.parse(fs.readFileSync(intentPath, "utf-8")) // import the intents
const {normalize, intentID, bestIntent} = require("./IntentMatcher") // import the functions defined in the intent matcher

app.use(express.static(path.join(__dirname, "dist"))) // serving the frontend
app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"))
})
// stores sessions for each socket/user.
const sessions= new Map()
function getSession(socketID){
    if (!sessions.has(socketID)){
        sessions.set(socketID,{
            stage:"start", // default stage
            context : {},
            fallbackCount : 0,
            responseCount : {}, // counts the number of responses given
            lastIntentID: null
        })
    }
    return sessions.get(socketID)
}
// array which stores the prefixes to previously visited topics, we do this so as to not repeat exactly the same response
const repeatPrefixes = [
    "As we talked before, ",
    "Just to remind you, ",
    "As we already covered, ",
    "To recap, ",
    "Like stated before, ",
    "As previously discussed, ",
    "If you recall, ",
    "As mentioned earlier, "
]
// function which returns the desired response for an intent
// NOTE: only the 'another question' intent has the property 'responses' others have  property 'response'
function getResponses(intent,session){
    // initializing the hit counter of the specific intent
    if (session.responseCount[intent.id] === undefined){
        session.responseCount[intent.id] = 0
    }
    // handling the case if the intent is 'another question'
   if(intent.responses) {
       let count = session.responseCount[intent.id]
       let variants = intent.responses // array which stores all variants of the 'another question' intent response
       let index = count % variants.length // rotate through the variants
       session.responseCount[intent.id] = count + 1 // update the count
       return variants[index].join("\n")
   }
   // handling the regular intents like housing, job market, etc
   let regularResponse = intent.response.join("\n")
    // we are checking if this intent has been visited before in this session
    if (session.responseCount[intent.id] > 0 && !["greeting", "soft_fallback", "hard_fallback"].includes(intent.id)){
        let prefixIndex = (session.responseCount[intent.id] - 1) % repeatPrefixes.length // rotate through the prefixes so as to prevent repetition of responses
        regularResponse = repeatPrefixes[prefixIndex] + regularResponse // append the prefix and the actual response
    }
    session.responseCount[intent.id] +=1
    return regularResponse
}

io.on("connection", (socket) => { // socket connection
    console.log(`connected ${socket.id}`)

    socket.on("disconnect", (reason) => { // socket disconnection
        console.log(`disconnect ${socket.id} due to ${reason}`)  // print the reason of disconnection on the console
    })

    socket.on("question", (data) => {
        console.log("received question:", data)// print the question from the frontend on the console
        const session=getSession(socket.id) // store session per socket connection
        if (data ==="reset"){ // reset the backend context as a result of pressing the reset button on the frontend
            sessions.set(socket.id,{
                stage:"start",
                context : {},
                fallbackCount : 0,
                responseCount : {},
                lastIntentID : null
            })
            return
        }
        let intent = bestIntent(normalize(data),session.stage)
        if(intent && session.lastIntentID === intent.id && !["greeting", "soft_fallback", "hard_fallback"].includes(intent.id) ){ // the bot does not output the same response back to back
            session.lastIntentID = intent.id
            intent = null // trigger fallback
        }

        if(!intent) { // we find no matching intent
            session.fallbackCount++ // increment the fallback count
            let fallbackType = ""
            if (session.fallbackCount > 3) { // trigger hard fallback
                fallbackType = "hard_fallback"
                session.fallbackCount = 0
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
            session.context = {...session.context, ...intent.context_updates} // update the context
            console.log(`Updated context for ${socket.id}:`,session.context) // log the context
        }
        session.stage=intent.next_stage ? intent.next_stage: session.stage
        session.lastIntentID = intent.id
        const answer = getResponses(intent, session) // getting the appropriate response
        socket.emit("answer",answer) // emit the response over the socket
    })
})

const PORT = process.env.PORT || 3000
server.listen(PORT ,() => {
    console.log(`server started at port ${PORT}`)
})