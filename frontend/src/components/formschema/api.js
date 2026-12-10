import axios from "axios";

const API = axios.create({
  baseURL:
    window.location.hostname === "localhost"
      ? "http://localhost:5001"
      : "https://class-project-inal.vercel.app",
});

export default API;
