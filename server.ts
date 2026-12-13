import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Groq from "groq-sdk";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let groqClient: Groq | null = null;
function getGroqClient() {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error("GROQ_API_KEY is missing");
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
}

let geminiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY is missing");
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API Route for latest exam updates using Groq (with Gemini Google Search fallback)
  app.post("/api/updates", async (req, res) => {
    const { certificationName } = req.body;

    try {
      if (process.env.GROQ_API_KEY) {
        const groq = getGroqClient();
        const completion = await groq.chat.completions.create({
          messages: [
            {
              role: "system",
              content:
                "You are a professional certification advisor. Provide concise, accurate summaries of certification exam domains and recent syllabus updates.",
            },
            {
              role: "user",
              content: `What are the latest updates, key focus areas, or exam changes regarding the ${certificationName} certification exam? Provide a brief, 2-3 sentence summary.`,
            },
          ],
          model: "llama-3.1-8b-instant",
        });

        const text = completion.choices[0]?.message?.content?.trim();
        if (text) {
          return res.json({ text });
        }
      }
      throw new Error("Skipping to Gemini updates");
    } catch (groqError) {
      try {
        const ai = getGeminiClient();
        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `What are the latest updates, changes, or news regarding the ${certificationName} certification exam? Provide a brief, 2-3 sentence summary.`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            tools: [{ googleSearch: {} }],
          },
        });
        return res.json({ text: response.text || "No recent exam changes reported." });
      } catch (geminiError: any) {
        console.error("Both Groq and Gemini Updates Error:", geminiError);
        return res.status(500).json({
          error: "Failed to fetch exam updates.",
        });
      }
    }
  });

  // API Route for generating questions using Groq with multi-model fallback
  app.post("/api/questions", async (req, res) => {
    const { certificationName, count, start, exclude = [] } = req.body;

    const excludeInstruction =
      exclude && exclude.length > 0
        ? `CRITICAL: Do NOT duplicate, repeat, or generate highly similar questions to these already generated questions:
${exclude.slice(-25).map((q: string) => `- ${q}`).join("\n")}

Please cover completely different topics, scenarios, or domains of the certification to ensure variety and complete coverage.`
        : "";

    const parseGroqQuestions = (responseText: string) => {
      const cleanJson = responseText.replace(/```json\n?|```/g, "").trim();
      const data = JSON.parse(cleanJson);
      let questions = data.questions || data;

      if (!Array.isArray(questions) && typeof questions === "object") {
        const arrayKey = Object.keys(questions).find((key) => Array.isArray(questions[key]));
        if (arrayKey) questions = questions[arrayKey];
      }

      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error("Groq returned an empty questions list");
      }

      return questions;
    };

    const generateWithGroqModel = async (modelName: string) => {
      const groq = getGroqClient();
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content:
              "You are a professional certification exam developer. Generate high-quality, challenging multiple-choice questions in JSON format. Always return valid JSON matching the requested schema.",
          },
          {
            role: "user",
            content: `Generate ${count} professional multiple-choice questions for the ${certificationName} certification exam (Questions ${start} to ${start + count - 1}). 
            Focus on core domains, technical accuracy, and professional difficulty.
            ${excludeInstruction}
            Return ONLY a valid JSON object with a "questions" key containing an array of objects with this exact structure: 
            {
              "questions": [
                { 
                  "id": "q-${start}-1", 
                  "text": "The question text", 
                  "options": ["Option A", "Option B", "Option C", "Option D"], 
                  "correctAnswer": 0, 
                  "explanation": "Detailed explanation" 
                }
              ]
            }`,
          },
        ],
        model: modelName,
        response_format: { type: "json_object" },
      });

      const responseText = completion.choices[0]?.message?.content || "{}";
      return parseGroqQuestions(responseText);
    };

    const generateWithGemini = async () => {
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: `Generate ${count} professional multiple-choice questions for the ${certificationName} certification exam (Questions ${start} to ${start + count - 1}).
Focus on core domains, technical accuracy, and professional difficulty.
${excludeInstruction}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                text: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctAnswer: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
              },
              required: ["id", "text", "options", "correctAnswer", "explanation"],
            },
          },
        },
      });

      const cleanText = (response.text || "[]").replace(/```json\n?|```/g, "").trim();
      const questions = JSON.parse(cleanText);
      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error("Gemini returned an empty questions list");
      }
      return questions;
    };

    if (process.env.GROQ_API_KEY) {
      const groqModels = [
        "llama-3.3-70b-versatile",
        "llama-3.1-8b-instant",
        "gemma2-9b-it",
        "llama3-70b-8192",
        "llama3-8b-8192",
      ];

      for (const modelName of groqModels) {
        try {
          console.log(`Generating questions with Groq (${modelName}) for ${certificationName}...`);
          const questions = await generateWithGroqModel(modelName);
          return res.json(questions);
        } catch (groqErr: any) {
          console.warn(`Groq model ${modelName} failed:`, groqErr?.message || groqErr);
          if (groqErr?.status === 401) break;
        }
      }
    }

    try {
      console.log(`Falling back to Gemini for ${certificationName}...`);
      const questions = await generateWithGemini();
      return res.json(questions);
    } catch (error: any) {
      console.error("Question Generation Error:", error);
      res.status(error?.status || 500).json({
        error: error instanceof Error ? error.message : "Failed to generate questions.",
        code: error?.code || "INTERNAL_ERROR",
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
