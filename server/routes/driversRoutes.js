const express = require("express");
const fetchLocation = require("../api/fetchApi");

const routes = express.Router();

routes.get("/location", async (req, res) => {
  const driversIp = req.query.ip;

  try {
    const response = await fetchLocation(driversIp);
    res.json(response);
  } catch (err) {
    console.log("Drivers Routes Error: ", err.message);
  }
});

module.exports = routes;