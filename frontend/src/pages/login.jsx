import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../components/formschema/api";
import {jwtDecode} from "jwt-decode";
function Login(){
      //const[email, setEmail] = useState("");
  //const[password, setPassword] = useState("");
      const location=useLocation();
  const navigate=useNavigate();
  const [logindata,setLogindata]=useState({
    email:"",
    password:""
  })
  function handlechange (e) {

    e.preventDefault();
    setLogindata({...logindata,
      [e.target.name]:e.target.value})
  }

  const handleSubmit=async(Event)=>{
    Event.preventDefault();
   try{
    const response= await API.post("/api/auth/login",logindata)
    if (response.data.success===true){
      localStorage.setItem("token",response.data.token)
      const decode=jwtDecode(response.data.token)
      console.log(decode)
      if(decode.role==="admin"){
      alert("login success");
      navigate("/adminlayout/admindashboard",{state:response.data.user})
      }else{
         alert("login success");
      navigate("/dashboard",{state:response.data.user})
      }
    }

   }catch(error){
    console.log(error.response.data)
   }


  }



    return(
        /* <div className="text-blue-500">HI </div>

        <input type="email" required placeholder="Enter your email" value={email} onChange={(param) => setEmail(param.target.value)} />
        <input type="password" required placeholder="Enter your password" value={password} onChange={(param) => setPassword(param.target.value)} />
        <button type="sumbit" onClick={()=>print()}>sumbit</button>} */
        <div className="min-h-screen flex items-center justify-center  ">
          <div className="bg-blue-200 p-8 rounded-2xl shadow-lg w-full max-w-md">
            <h1 className="text-2xl text-center font-bold mb-4">Login to your Account</h1>
      <form onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-gray- text-center">Enter Your Email</label>
        <input type="email" required placeholder="Enter your email" name="email"  onChange={handlechange} />
        <input type="password" required placeholder="Enter your password" name="password" onChange={handlechange} />
        <button type="submit" >submit</button>
      </form>
      </div>
      </div>
      )
} export default Login;

