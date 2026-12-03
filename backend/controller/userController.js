const User=require("../models/user");

const getusers=async(req,res)=>{
    try{
    const user=await User.find().select("-password");
    res.status(200).json({
        success:true,
        message:"data fetched",
        data:user

    })

}
catch(error){
    res.status(500).json({
        success:false,
        message:error
    })
}}
const getuserbyid=async(req,res)=>{
    try{
        const user=await User.findById(req.user.id).select("-password")
        res.status(200).json({
            success:true,
            message:"User Data Fetched",
            data:user
        })
    }catch(error){
        res.status(500).json({
            succes:false,
            message:error.message
        })
    }
}

module.exports={getusers,getuserbyid}
