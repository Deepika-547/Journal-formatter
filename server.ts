import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import mammoth from "mammoth";
import { parsePaperText, analyzeTemplateText } from "./server/gemini.ts";
import { generateDocx, IEEE_PRESET, ELSEVIER_PRESET } from "./server/docx-generator.ts";
import { PaperData, FormattingRules } from "./src/types.ts";

dotenv.config();

async function startServer() {
  const app = express();
const PORT = Number(process.env.PORT) || 3000;
  // Enhance request size limits for handling base64 document uploads (drafts/templates) safely
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ limit: "15mb", extended: true }));

  // API Route: Heartbeat / Health
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date() });
  });

  // API Route: Extract text from uploaded DOCX file
  app.post("/api/extract-text", async (req, res) => {
    try {
      const { fileBase64 } = req.body;
      if (!fileBase64) {
        return res.status(400).json({ error: "No file content (base64) provided." });
      }

      const buffer = Buffer.from(fileBase64, "base64");
      const extractResult = await mammoth.extractRawText({ buffer });
      
      res.json({ 
        success: true, 
        text: extractResult.value
      });
    } catch (err: any) {
      console.error("Error extracting DOCX text:", err);
      res.status(500).json({ error: "Failed to parse Word document: " + err.message });
    }
  });

  // API Route: Use Gemini to parse unformatted paper text into formal PaperData schema
  app.post("/api/parse-paper", async (req, res) => {
    try {
      const { text } = req.body;
      if (!text || text.trim().length === 0) {
        return res.status(400).json({ error: "Please provide the text content of your paper draft." });
      }

      const paperData = await parsePaperText(text);
      res.json({ success: true, paperData });
    } catch (err: any) {
      console.error("Error parsing paper text via Gemini:", err);
      res.status(500).json({ error: err.message || "Failed to identify document structures." });
    }
  });

  // API Route: Extract layout formatting rules from uploaded template DOCX text
  app.post("/api/analyze-template", async (req, res) => {
    try {
      const { text } = req.body;
      if (!text || text.trim().length === 0) {
        return res.status(400).json({ error: "No template text provided for rule extraction." });
      }

      const rules = await analyzeTemplateText(text);
      res.json({ success: true, rules });
    } catch (err: any) {
      console.error("Error extracting template styles:", err);
      res.status(500).json({ error: "Failed to extract formatting properties: " + err.message });
    }
  });

  // API Route: Compile paper JSON and style rules, returning binary DOCX stream natively
  app.post("/api/generate-docx", async (req, res) => {
    try {
      // Expect full paper structures + rules from structural form
      const { paperData, rules } = req.body as { paperData: PaperData; rules: FormattingRules };
      
      if (!paperData || !rules) {
        return res.status(400).json({ error: "Missing paperData structure or formatting style rules." });
      }

      const docBuffer = await generateDocx(paperData, rules);

      const filename = `${(paperData.title || "Formatted_Paper")
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, "_")
        .substring(0, 40)}.docx`;

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename}"`
      );
      res.end(docBuffer);
    } catch (err: any) {
      console.error("Error compiling word file:", err);
      res.status(500).json({ error: "Failed to generate Word document: " + err.message });
    }
  });

  // Setup Vite Dev Server / Static files
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Journal Formatter] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server boot error:", err);
});
