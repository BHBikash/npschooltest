const axios = require("axios");

/**
 * Wraps a translation API call. Swap the implementation inside this function
 * if you switch providers (Google Translate API <-> LibreTranslate, etc.)
 * without touching any controller code.
 *
 * @param {string} text - source text to translate
 * @param {string} targetLang - "en" or "bn"
 * @returns {Promise<string>} translated text (draft — admin must review before publish)
 */
const translateText = async (text, targetLang) => {
  if (!text || !text.trim()) return "";

  try {
    const response = await axios.post(
      `https://translation.googleapis.com/language/translate/v2?key=${process.env.GOOGLE_TRANSLATE_API_KEY}`,
      {
        q: text,
        target: targetLang
      }
    );
    return response.data.data.translations[0].translatedText;
  } catch (error) {
    console.error("Translation API error:", error.message);
    // Fail gracefully — return empty string so the fallback rule (show `en`) kicks in
    return "";
  }
};

/**
 * Given a bilingual field object where only one language was typed by admin,
 * fills in the other with an auto-translate draft.
 * e.g. fillBilingualDraft({ en: "Sports Day", bn: "" }) -> { en, bn, translationStatus: "auto-draft" }
 */
const fillBilingualDraft = async (field) => {
  if (field.en && !field.bn) {
    field.bn = await translateText(field.en, "bn");
    field.translationStatus = "auto-draft";
  } else if (field.bn && !field.en) {
    field.en = await translateText(field.bn, "en");
    field.translationStatus = "auto-draft";
  } else {
    field.translationStatus = field.translationStatus || "manual";
  }
  return field;
};

module.exports = { translateText, fillBilingualDraft };
