const axios = require("axios");
const api = "http://ip-api.com/json/";

async function fetchLocation(userIP) {
  try {
    const response = await axios.get(`${api + userIP}`);
    console.log("fetch result: ", response.data);
    return response.data;
  } catch (error) {
    console.log("Fetch error: ", error)
  }
}

module.exports = fetchLocation;