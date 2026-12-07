const express = require("express")
const router = express.Router();

const {getusers,getuserbyid, updateuserprofile} = require("../controller/userController");
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

router.get("/getUsers",
    authmiddleware,
    authorizedrole("admin"),
    getusers
)
router.patch("/updateuserprofile",authmiddleware,authorizedrole("admin"),updateuserprofile)
router.get("/getuserbyid",authmiddleware,getuserbyid)
module.exports=router;
