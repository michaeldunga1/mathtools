const express = require("express");
const path = require("path");

const app = express();
const HOST = process.env.HOST || "0.0.0.0";
const PORT = Number(process.env.PORT) || 3000;

app.set("trust proxy", 1);

app.use(express.static(path.join(__dirname, "public")));

app.get("/healthz", (_req, res) => {
  res.status(200).send("ok");
});

app.listen(PORT, HOST, () => {
  console.log(`MathTools running at http://${HOST}:${PORT}`);
  console.log(`  Unit Converter:        http://localhost:${PORT}/`);
  console.log(`  Scientific Calculator: http://localhost:${PORT}/calculator.html`);
  console.log(`  Math Toolbox:          http://localhost:${PORT}/tools.html`);
  console.log(`  Formula Reference:     http://localhost:${PORT}/reference.html`);
});
