const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const agent = require("../agent/agent.js");
async function startSocketServer(httpServer) {
  const io = new Server(httpServer, {}); 

  io.use((socket, next) => {
    const cookies = socket.handshake.headers.cookie;
    const token = cookies
      ? cookies.split(";").find((cookie) => cookie.trim().startsWith("token="))
      : null;
    if (!token) {
      return next(new Error("Authentication error: No token provided"));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded; // Attach user info to socket object
      socket.token = token;
      next();
    } catch (error) {
      return next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    console.log("A user connected: " + socket.id);


    socket.on("message" , async(data)=>{
      const agentResponse = await agent.invoke({
        messages:[
          {
            role:"user",
            content:data
          }

        ]
      } ,{
        metaData:{
          socketId:socket.id,
          token:socket.token  
        }
      })
    })
  });
}

module.exports = { startSocketServer };