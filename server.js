const fs = require("fs");
const path = require("path");
const express = require("express");

const pages = {
  200: path.join(__dirname, "public/index.html"),
  404: path.join(__dirname, "assets/page_NOT_FOUND.html"),
};

const prompts = {};
const responses = {};
const connections = {};
const codes = {};

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  return res.status(200).sendFile(pages["200"]);
});

app.use("/src", express.static(path.join(__dirname, "src")));

app.use("/src", (req, res) => {
  res.status(404).sendFile(pages["404"]);
});

app.get("/AI/:token/register/:rc", (req, res) => {
  const { token, rc } = req.params;
  connections[token] = {
    checkActive: true,
    active: true,
    rc: rc,
  };

  codes[rc] = token;

  res.status(200).send("registered");
});

app.post("/AI/:token/prompt", (req, res) => {
  const { prompt } = req.body;
  const { token } = req.params;

  if (!prompt || typeof prompt !== "string") {
    return res
      .status(400)
      .json({ success: false, error: "Missing or invalid prompt" });
  }
  if (!token || typeof token !== "string") {
    return res
      .status(400)
      .json({ success: false, error: "Missing or invalid token" });
  }

  responses[token] = "";
  prompts[token] = prompt;

  res.status(200).json({ success: true });
});

app.get("/AI/:token/get_prompt", (req, res) => {
  const { token } = req.params;
  const prompt = prompts[token];
  if (!prompt) return res.status(200).json({ value: null });

  res.status(200).json({ value: prompt });
  delete prompt[token];
});

app.post("/AI/:token/respond", (req, res) => {
  const { response } = req.body;
  const { token } = req.params;

  if (!response || typeof response !== "string") {
    return res
      .status(400)
      .json({ success: false, error: "Missing or invalid response" });
  }
  if (!token || typeof token !== "string") {
    return res
      .status(400)
      .json({ success: false, error: "Missing or invalid token" });
  }

  prompts[token] = "";
  responses[token] = response;

  res.status(200).json({ success: true });
});

app.get("/AI/:token/get_response", (req, res) => {
  const { token } = req.params;
  const response = responses[token];
  if (!response) return res.status(200).json({ value: null });

  res.status(200).json({ value: response });
  delete response[token];
});

app.get("/AI/:token/clear", (req, res) => {
  const { token } = req.params;
  responses[token] = "";
  prompts[token] = "";

  res.status(200).send("Cleared");
});

app.get("/AI/:token/is_active", (req, res) => {
  const { token } = req.params;

  isActive = true;

  if (!connections[token] || connections[token].active == false) {
    isActive = false;
  }

  res.status(200).json({ token: token, active: isActive });
});

app.get("/AI/:rc/get_token", (req, res) => {
  const { rc } = req.params;

  if (!codes[rc]) {
    res.status(200).json({ token: null });
  }

  res.status(200).json({ token: codes[rc] });
});

app.get("/AI/:token/get_rc", (req, res) => {
  const { token } = req.params;

  if (!connections[token]) {
    res.status(200).json({ rc: null });
  }

  res.status(200).json({ rc: connections[token].rc });
});

app.use("/", express.static(path.join(__dirname, "public")));

app.use("/", (req, res) => {
  res.status(404).sendFile(pages["404"]);
});

app.use((req, res) => {
  res.status(404).sendFile(pages["404"]);
});

let port = 5555;

if (process.getuid() == 0) port = 80;

app.listen(port, () => {
  console.log("App Hosted On Port " + port);
});

setInterval(function () {
  for (token in connections) {
    token_data = connections[token];
    token_data.active = token_data.checkActive;
    token_data.checkActive = false;

    if (!token_data.active) {
      delete connections[token];
    }
  }
}, 1000);
