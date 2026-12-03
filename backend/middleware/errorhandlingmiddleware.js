const  errormiddleware =(err,req,res,next)=>{
    const statuscode=err.statusCode||500;

res.status(statuscode).json({
    success:false,
    message:err.message||"Internal servercode"
})
}
module.exports=errormiddleware
