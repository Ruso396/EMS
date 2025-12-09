import axios from "axios";

const API = axios.create({
  baseURL: "http://Enter_Your_IP/EMS-backend/",   // ← FINAL CORRECT
  headers: { "Content-Type": "application/json" },
});

export const UPLOADS_BASE_URL = "http://Enter_Your_IP/EMS-backend/uploads/";

export default API;
