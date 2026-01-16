import React, { useState, useEffect } from "react";
import { Volume2, Copy, ArrowLeftRight, Check } from "lucide-react";

function TranslateApp() {
  const [sourceText, setSourceText] = useState("Hello, how are you");
  const [translatedText, setTranslatedText] = useState("");
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("fr");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedSource, setCopiedSource] = useState(false);
  const [copiedTarget, setCopiedTarget] = useState(false);
  const [charCount, setCharCount] = useState(23);

  const languages = [
    { code: "auto", name: "Detect Language" },
    { code: "en", name: "English" },
    { code: "fr", name: "French" },
    { code: "es", name: "Spanish" },
    { code: "de", name: "German" },
    { code: "it", name: "Italian" },
    { code: "pt", name: "Portuguese" },
    { code: "ru", name: "Russian" },
    { code: "ja", name: "Japanese" },
    { code: "zh", name: "Chinese" },
  ];

  // Translate on component mount
  useEffect(() => {
    handleTranslate();
  }, []);

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;

    setIsLoading(true);
    try {
      const langPair = `${sourceLang}|${targetLang}`;
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
          sourceText
        )}&langpair=${langPair}`
      );

      const data = await response.json();
      setTranslatedText(data.responseData.translatedText);
    } catch (error) {
      console.error("Translation error:", error);
      setTranslatedText("Translation error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSourceTextChange = (e) => {
    const text = e.target.value;
    if (text.length <= 500) {
      setSourceText(text);
      setCharCount(text.length);
    }
  };

  const handleSwapLanguages = () => {
    if (sourceLang === "auto") return;

    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };

  const handleSpeak = (text, lang) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang =
        lang === "auto" ? "en-US" : `${lang}-${lang.toUpperCase()}`;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleCopy = async (text, isSource) => {
    try {
      await navigator.clipboard.writeText(text);
      if (isSource) {
        setCopiedSource(true);
        setTimeout(() => setCopiedSource(false), 2000);
      } else {
        setCopiedTarget(true);
        setTimeout(() => setCopiedTarget(false), 2000);
      }
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Translate App
          </h1>
          <p className="text-gray-600">
            Translate text between multiple languages instantly
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Language Selection Header */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
            <div className="flex-1">
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
                className="w-full md:w-auto bg-white/20 backdrop-blur-sm text-white border border-white/30 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-white/50"
              >
                {languages.map((lang) => (
                  <option
                    key={lang.code}
                    value={lang.code}
                    className="text-gray-800"
                  >
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleSwapLanguages}
              disabled={sourceLang === "auto"}
              className="mx-4 p-2 hover:bg-white/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Swap languages"
            >
              <ArrowLeftRight className="w-5 h-5" />
            </button>

            <div className="flex-1 flex justify-end">
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="w-full md:w-auto bg-white/20 backdrop-blur-sm text-white border border-white/30 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-white/50"
              >
                {languages
                  .filter((lang) => lang.code !== "auto")
                  .map((lang) => (
                    <option
                      key={lang.code}
                      value={lang.code}
                      className="text-gray-800"
                    >
                      {lang.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* Translation Areas */}
          <div className="grid md:grid-cols-2 divide-x divide-gray-200">
            {/* Source Text */}
            <div className="p-6">
              <div className="relative">
                <textarea
                  value={sourceText}
                  onChange={handleSourceTextChange}
                  placeholder="Enter text to translate..."
                  className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-gray-800"
                  maxLength={500}
                />
                <div className="absolute bottom-2 right-2 text-sm text-gray-500">
                  {charCount}/500
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <button
                  onClick={() => handleSpeak(sourceText, sourceLang)}
                  disabled={!sourceText}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Listen"
                >
                  <Volume2 className="w-4 h-4" />
                  <span className="text-sm">Listen</span>
                </button>

                <button
                  onClick={() => handleCopy(sourceText, true)}
                  disabled={!sourceText}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Copy"
                >
                  {copiedSource ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span className="text-sm">
                    {copiedSource ? "Copied!" : "Copy"}
                  </span>
                </button>
              </div>
            </div>

            {/* Translated Text */}
            <div className="p-6 bg-gray-50">
              <div className="relative">
                <div className="w-full h-48 p-4 bg-white border border-gray-300 rounded-lg overflow-y-auto text-gray-800">
                  {isLoading ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">
                      {translatedText || "Translation will appear here..."}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <button
                  onClick={() => handleSpeak(translatedText, targetLang)}
                  disabled={!translatedText || isLoading}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Listen"
                >
                  <Volume2 className="w-4 h-4" />
                  <span className="text-sm">Listen</span>
                </button>

                <button
                  onClick={() => handleCopy(translatedText, false)}
                  disabled={!translatedText || isLoading}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Copy"
                >
                  {copiedTarget ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span className="text-sm">
                    {copiedTarget ? "Copied!" : "Copy"}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Translate Button */}
          <div className="p-6 bg-gray-50 border-t border-gray-200">
            <button
              onClick={handleTranslate}
              disabled={!sourceText || isLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-3 px-6 rounded-lg shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Translating..." : "Translate"}
            </button>
          </div>
        </div>

        <div className="text-center mt-6 text-sm text-gray-600">
          Powered by MyMemory Translation API
        </div>
      </div>
    </div>
  );
}

export default TranslateApp;
