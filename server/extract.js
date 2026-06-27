import fs from "fs";
import path from "path";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";
import Tesseract from "tesseract.js";

/**
 * Extracts raw text from an uploaded file, regardless of its type.
 * Supports: PDF, DOCX, TXT/MD, and images (via OCR for handwritten/printed notes).
 */
export async function extractText(filePath, mimeType, originalName) {
  const ext = path.extname(originalName).toLowerCase();

  try {
    // PDF documents (textbooks, papers, slides exported as PDF)
    if (mimeType === "application/pdf" || ext === ".pdf") {
      const buffer = fs.readFileSync(filePath);
      const data = await pdfParse(buffer);
      if (data.text && data.text.trim().length > 50) {
        return { text: data.text, method: "pdf-text" };
      }
      // Fallback: scanned PDF with no extractable text — not handled here,
      // we tell the user to upload page images instead for OCR.
      return {
        text: data.text || "",
        method: "pdf-text-sparse",
        warning:
          "This PDF appears to be scanned/image-based with little extractable text. For best results, try uploading it as images instead.",
      };
    }

    // Word documents
    if (
      mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      ext === ".docx"
    ) {
      const buffer = fs.readFileSync(filePath);
      const result = await mammoth.extractRawText({ buffer });
      return { text: result.value, method: "docx" };
    }

    // Plain text / markdown
    if (mimeType === "text/plain" || ext === ".txt" || ext === ".md") {
      const text = fs.readFileSync(filePath, "utf-8");
      return { text, method: "plaintext" };
    }

    // Images — handwritten notes, photographed textbook pages, screenshots
    if (mimeType.startsWith("image/")) {
      const { data } = await Tesseract.recognize(filePath, "eng");
      return { text: data.text, method: "ocr", confidence: data.confidence };
    }

    return { text: "", method: "unsupported", warning: `Unsupported file type: ${ext}` };
  } catch (err) {
    console.error("Extraction error:", err);
    return { text: "", method: "error", warning: `Failed to extract text: ${err.message}` };
  }
}
