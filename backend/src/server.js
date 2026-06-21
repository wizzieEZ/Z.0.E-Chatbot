const express = require('express');
const app = express();
const http = require("http")
const server = http.createServer(app);
const { Server } = require("socket.io")
const io = new Server(server);
const Intentspath=path.join(__dirname,"data","intents.json")


app.use(express.static("public"));
io.on("connection", (socket) => {
    console.log(`connected ${socket.id}`);

    socket.on("disconnect", (reason) => {
        console.log(`disconnect ${socket.id} due to ${reason}`);
    });

    socket.on("question", (data) => {
        console.log("received question:", data);
        const answer ="placeholder answer";
        socket.emit("answer",answer);
    });
});

server.listen(5000, () => {
    console.log("server started at port 5000");
});