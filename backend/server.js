const express = require("express")
const cors = require("cors")


const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()
connectDB()

const userRoutes = require("./routes/userRoutes")
const authRoutes=require("./routes/authroutes")
const taskRoutes=require("./routes/taskRoutes")
const error=require("./middleware/errorhandlingmiddleware")
const limiter=require("./middleware/ratelimitmidddleware")
const teamRoutes = require("./routes/teamRoutes");
const projectRoutes = require("./routes/projectRoutes");
const app = express()

const allowedorgins=[
    "http://localhost:5173",
    "https://class-project-puce.vercel.app"
]
const corsOptions={
    origin: function(origin,callback){
        if(!origin){
            return callback(null,true)
        }
        if(allowedorgins.includes(origin)){
            return callback(null,true)
        }else{
            callback(new Error("not allowed by cors"))
        }
    },
    methods:["GET","PUT","POST","DELETE","PATCH"],
    allowedheaders:["Content-Type","Authorization"]
}
app.use(cors(corsOptions))
app.use(express.json())
app.use("/api/users",limiter, userRoutes);
app.use("/api/auth", limiter,authRoutes);
app.use("/api/tasks",taskRoutes)
app.use("/api/teams", teamRoutes);
app.use("/api/projects", projectRoutes);
app.use(error)

app.listen(5001,()=>{
    console.log("Server is running on port 5001")
})
