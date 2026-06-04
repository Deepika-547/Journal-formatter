import { GoogleGenAI, Type } from "@google/genai";
import { PaperData, FormattingRules } from "../src/types.ts";

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const PAPER_PARSER_SYSTEM_INSTRUCTION = `You are an expert academic format parser. 
Your job is to read an unformatted or raw research paper text, accurately locate the semantic sections, and parse them into a strict structured JSON payload matching the requested schema.

Guidelines:
1. Extract Title, Authors, and Affiliations accurately from the beginning of the text.
2. Abstract: Extract the abstract fully.
3. Keywords: Extract any listed keywords.
4. Sections: Chronologically capture the body chapters (e.g., Introduction, Literature Review, Methodology, Design, Results, Conclusion, Summary). Keep the text paragraphs clean, using double newlines to split paragraphs cleanly inside each section's content. Do not include section numbering inside the 'heading' field, just the title itself (e.g., use 'Introduction' instead of 'I. INTRODUCTION' or '1. Introduction').
5. References: Extract the individual bibliographic items at the end. Split them into clean individual string items without leading numbers or brackets in the individual item text if possible, or preserve them.`;

/**
 * Uses Gemini to parse a raw unformatted paper string into a structured PaperData object.
 */
export async function parsePaperText(rawText: string): Promise<PaperData> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: [
      { text: "Here is the raw, unformatted paper text to analyze:\n\n" + rawText }
    ],
    config: {
      systemInstruction: PAPER_PARSER_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Title of the research paper" },
          authors: { type: Type.STRING, description: "Authors names string" },
          affiliations: { type: Type.STRING, description: "Author institutions, departments, or emails" },
          abstract: { type: Type.STRING, description: "Abstract text" },
          keywords: { type: Type.STRING, description: "Keywords list usually under abstract" },
          sections: {
            type: Type.ARRAY,
            description: "An array of the chapters or sections of the research paper in order.",
            items: {
              type: Type.OBJECT,
              properties: {
                heading: { type: Type.STRING, description: "Section name, e.g. Introduction" },
                content: { type: Type.STRING, description: "All text paragraphs inside this section" }
              },
              required: ["heading", "content"]
            }
          },
          references: {
            type: Type.ARRAY,
            description: "List of reference items / bibliography",
            items: { type: Type.STRING }
          }
        },
        required: ["title", "authors", "abstract", "sections", "references"]
      }
    }
  });

  const parsedText = response.text;
  if (!parsedText) {
    throw new Error("Empty response from formatting analyzer.");
  }

  return JSON.parse(parsedText) as PaperData;
}

const TEMPLATE_ANALYZER_SYSTEM_INSTRUCTION = `You are an expert academic layout designer.
Your task is to analyze the formatting rules, structure, and design hints from the text of a journal template or sample journal article. Based on the visual hints in the text, extract custom formatting style properties and return a structured JSON conforming strictly to the requested schema.

Determine:
1. Font family: Select standard ones like Times New Roman, Arial, Georgia, Calibri, Courier New.
2. Base Font Size (pt): Font size used in body text, e.g., 10, 11, or 12.
3. Line spacing: 1.0 (single), 1.15, 1.5, or 2.0 (double).
4. Column count: Is it visual double-column (2) or single-column (1) layout?
5. Font scale: Font size for title, authors, abstracts, section headings (heading1), and subheadings (heading2) in points.
6. Margins (in points, e.g. 1 inch = 72 pt, 0.75 inch = 54 pt).
7. Heading style: Are main headings 'uppercase' (e.g. I. INTRODUCTION), 'numbered' (e.g. 1. Introduction), or 'bold-only' (Introduction).
8. References key: 'numeric' (e.g. [1]) or 'author-year' (e.g. Smith 2024).`;

/**
 * Uses Gemini to parse custom formatting rules from a sample template text.
 */
export async function analyzeTemplateText(rawTemplateText: string): Promise<FormattingRules> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: [
      { text: "Here is the raw sample text from the template document to analyze:\n\n" + rawTemplateText }
    ],
    config: {
      systemInstruction: TEMPLATE_ANALYZER_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Descriptive name for the custom template styles" },
          fontFamily: { type: Type.STRING, description: "Font Family name" },
          fontSizeBase: { type: Type.INTEGER, description: "Main body text size in pt" },
          lineSpacing: { type: Type.NUMBER, description: "Double or single spacing multiplier" },
          columnCount: { type: Type.INTEGER, description: "Number of text columns: 1 or 2" },
          titleSize: { type: Type.INTEGER, description: "Main paper title font size in pt" },
          authorSize: { type: Type.INTEGER, description: "Authors list size in pt" },
          abstractSize: { type: Type.INTEGER, description: "Abstract text font size in pt" },
          heading1Size: { type: Type.INTEGER, description: "First-level section heading size in pt" },
          heading2Size: { type: Type.INTEGER, description: "Second-level subsection heading size in pt" },
          margins: {
            type: Type.OBJECT,
            properties: {
              top: { type: Type.INTEGER, description: "Top margin in points" },
              bottom: { type: Type.INTEGER, description: "Bottom margin in points" },
              left: { type: Type.INTEGER, description: "Left margin in points" },
              right: { type: Type.INTEGER, description: "Right margin in points" }
            },
            required: ["top", "bottom", "left", "right"]
          },
          headingStyle: { type: Type.STRING, description: "Heading standard format style", enum: ["uppercase", "numbered", "bold-only"] },
          referencesStyle: { type: Type.STRING, description: "Reference styling citation format", enum: ["numeric", "author-year"] }
        },
        required: ["name", "fontFamily", "fontSizeBase", "columnCount", "headingStyle", "referencesStyle"]
      }
    }
  });

  const parsedText = response.text;
  if (!parsedText) {
    throw new Error("Empty template rules analysis response from Gemini.");
  }

  const rules = JSON.parse(parsedText);
  
  // Fill default values for margins if missing of invalid
  if (!rules.margins) {
    rules.margins = { top: 72, bottom: 72, left: 72, right: 72 };
  }
  if (!rules.titleSize) rules.titleSize = rules.fontSizeBase * 2;
  if (!rules.authorSize) rules.authorSize = rules.fontSizeBase + 1;
  if (!rules.abstractSize) rules.abstractSize = rules.fontSizeBase - 1;
  if (!rules.heading1Size) rules.heading1Size = rules.fontSizeBase + 2;
  if (!rules.heading2Size) rules.heading2Size = rules.fontSizeBase;

  return rules as FormattingRules;
}
