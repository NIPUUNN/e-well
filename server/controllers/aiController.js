const { GoogleGenAI } = require("@google/genai");
const { saveMessage, getMessagesByUser } = require("../models/aiModel");
const { getHealthContext } = require("../services/healthContextService");

const MODEL_CANDIDATES = [
  process.env.GEMINI_MODEL,
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
].filter(Boolean);
const AI_TIMEOUT_MS = 15000;

const getGeminiClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment");
  }

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });
};

const withTimeout = (promise, ms) =>
  Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Gemini request timed out")), ms);
    }),
  ]);

const extractText = (response) => {
  if (!response) return "";
  if (typeof response.text === "string") return response.text;
  if (typeof response.output_text === "string") return response.output_text;
  const parts = response.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts)) {
    return parts.map((part) => part.text || "").join("");
  }
  return "";
};

const generateText = async (prompt) => {
  const ai = getGeminiClient();
  let lastError = null;

  for (const model of MODEL_CANDIDATES) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: prompt,
        }),
        AI_TIMEOUT_MS
      );

      const answer = extractText(response);
      if (!answer || !answer.trim()) {
        throw new Error("Gemini returned an empty response");
      }
      return answer.trim();
    } catch (error) {
      lastError = error;
      console.error(`Gemini model ${model} failed:`, error.message);
    }
  }

  throw lastError || new Error("Gemini request failed");
};

const generateAIResponse = async (userMessage, history = []) => {
  const recentHistory = history.slice(-8).map((item) => {
    const speaker = item.role === "ai" ? "E-WELL" : "Student";
    return `${speaker}: ${item.content}`;
  });

  return generateText(
    [
      "You are E-WELL, a friendly student wellness assistant.",
      "Give supportive, practical, easy-to-understand guidance about general wellbeing, study stress, sleep, hydration, mood, and healthy routines.",
      "Do not diagnose medical or mental health conditions or claim to replace a qualified professional.",
      "If the user describes immediate danger or a risk of self-harm, encourage them to contact local emergency services or a trusted person immediately.",
      "Keep replies concise, empathetic, and actionable.",
      "",
      recentHistory.length ? "Recent conversation:" : "",
      ...recentHistory,
      "",
      "Student's message:",
      userMessage,
    ]
      .filter(Boolean)
      .join("\n")
  );
};

const sendMessage = async (req, res) => {
  const content = req.body.content || req.body.message;
  const userId = req.user.id;

  if (typeof content !== "string" || !content.trim()) {
    return res.status(400).json({
      success: false,
      message: "Message content is required",
    });
  }

  try {
    const cleanContent = content.trim().slice(0, 4000);
    const history = await getMessagesByUser(userId);
    const userMsg = await saveMessage(userId, "user", cleanContent);

    let aiResponseContent;

    try {
      aiResponseContent = await generateAIResponse(cleanContent, history);
    } catch (error) {
      console.error("Gemini response generation failed:", error.message);

      return res.status(502).json({
        success: false,
        message: "The AI assistant is temporarily unavailable. Please try again.",
      });
    }

    const aiMsg = await saveMessage(userId, "ai", aiResponseContent);

    return res.status(201).json({
      success: true,
      answer: aiMsg.content,
      messages: [userMsg, aiMsg],
    });
  } catch (error) {
    console.error("Error in sendMessage controller:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process your message right now.",
    });
  }
};

const getHistory = async (req, res) => {
  try {
    const history = await getMessagesByUser(req.user.id);

    return res.status(200).json({
      success: true,
      messages: history,
    });
  } catch (error) {
    console.error("Error in getHistory controller:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load chat history.",
    });
  }
};

const getWellnessAdvice = async (req, res) => {
  try {
    const userId = req.user.id;
    const healthContext = await getHealthContext(userId);

    const advice = await generateText(
      [
        "You are E-WELL, a supportive student wellness coach.",
        "Personalize your advice using the student's actual records below.",
        "Identify simple patterns in mood, sleep, hydration and stress.",
        "Suggest 3 to 5 practical actions tailored to the available data.",
        "If a category has no records, say there is not enough data for it.",
        "Do not invent measurements or claim that missing records exist.",
        "Do not diagnose conditions or prescribe treatment.",
        "Keep the language friendly, clear and easy to follow.",
        "If the records indicate high stress, respond supportively without judgment.",
        "",
        "Student's recent wellness records (JSON):",
        JSON.stringify(healthContext, null, 2),
      ].join("\n")
    );

    return res.status(200).json({
      success: true,
      advice,
      data: healthContext,
    });
  } catch (error) {
    console.error("Wellness coach error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to generate personalized wellness advice.",
    });
  }
};

module.exports = {
  sendMessage,
  getHistory,
  getWellnessAdvice,
};
