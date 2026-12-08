const mongoose= require("mongoose");
const userSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true,
        minlength:[3,"name must be contain 3 or more character"]
    },
    email:{
        type:String,
        required:true,
        unique:true,
        trim:true,
        lowercase:true

    },
    password:{
        type:String,
        required:true,
        min:[8,"password must be contain atleast 8 characters"]
    },
    age:{
        type:Number,
        required:true,
        min:[18,"Age must be greater than 18"]

    },
    role:{
        type:String,
        default:"user"
    },
    profilePhotoKey:{
        type:String,
        default:null
    }
})
module.exports=mongoose.model("User",userSchema);
