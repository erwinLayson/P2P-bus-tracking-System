import axios from "axios";

export async function fetchAPI(url) {
  try {
    const userIP = await getUserIp();
    const response = await axios.get(url+`?ip=${userIP}`);
    return response.data;
  } catch (err) {
    console.error("Fetch error:", err.message);
  }
}

async function getUserIp() {
  const userIP = await axios.get("https://api.ipify.org?format=json");
  console.log("User IP:", userIP.data.ip);
  return userIP.data.ip;
}