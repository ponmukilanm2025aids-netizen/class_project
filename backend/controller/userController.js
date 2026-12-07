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
const updateuserprofile=async(req,res,next)=>{
    try{
        const{id,name,email,age}=req.body;
        const update={}
        if(id=== undefined){
            return res.status(400).json({
                success:false,
                message:"need id for update"
            })
        }
        if(name!==undefined) update.name=name;
         if(email!==undefined) update.email=email;
          if(age!==undefined) update.age=age;
    if(Object.keys(update).length === 0){
       return  res.status(400).json({
            success:false,
            message:"no valid fileds are provided"
        })
    }console.log(update)
    const updateuser= await User.findByIdAndUpdate(
        id,
        update,
        {
            new:true,
            runValidators:true
        }
    ).select("-password")
    if(!updateuser){
        res.status(404).json({
            success:false,
            message:"user not found"
        })
    }res.status(200).json({
        success:true,
        message:"updated succesfully"
    })

    }catch(error){
        next(error)
    }
}
module.exports={getusers,getuserbyid,updateuserprofile}
