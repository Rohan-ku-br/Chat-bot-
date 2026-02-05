require('dotenv').config()
const app = require('./src/app')
const { createServer } = require("http");
const { Server } = require("socket.io");
const generateResponse = require('./src/service/ai.service');
const { Models } = require('@google/genai');
const { text } = require('stream/consumers');

const httpServer = createServer(app);
const io = new Server(httpServer, { 
     cors: {
    origin: "http://localhost:5173/",
  
  }
 });

const chatHistory = []

io.on("connection", (socket) => {
    console.log('socket is connect');
    
    socket.on("disconnect", ()=>{
        console.log('disconnect socket.io');        
    })

    socket.on("ai_message", async (data)=>{

        // console.log('user prompt ', data);
        chatHistory.push({
            role:"user",
            parts:[{text:data}]
        })
        
        const response = await generateResponse(chatHistory)

        chatHistory.push({
            role:"model",
            parts:[{text: response}]
        })
        socket.emit('ai-message-response', response)
       
        

        
    })    

});


httpServer.listen(3000, ()=>{
    console.log('server run on port number 3000');
    
})