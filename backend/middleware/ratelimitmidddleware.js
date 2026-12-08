const ratelimit=require("express-rate-limit")
const limiter=ratelimit({
    windowsMs:1*60*1000,
    limit:5,
    message:{
        success:false,
        message:"too many Attempt please try again sometimes"
    },
    standardHeaders:"draft-8",
    legacyHeaders:false
})
module.exports=limiter;
