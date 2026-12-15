import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getActiveKey, getGeminiKey, getGroqKey, setGeminiKey as saveGeminiKeyToStorage, setGroqKey as saveGroqKeyToStorage, hasUsableKey, getProviderStatus, detectProvider } from "./aiClient";

const ApiKeyContext = createContext(null);

export function ApiKeyProvider({ children }) {
  const [apiKey, setApiKeyState] = useState(() => getActiveKey());

  const refreshKey = useCallback(() => {
    const current = getActiveKey();
    setApiKeyState(current);
  }, []);

  useEffect(() => {
    const handleStorage = () => refreshKey();
    const handleCustomChange = (e) => {
      if (e?.detail !== undefined) {
        setApiKeyState(e.detail);
      } else {
        refreshKey();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("groq-key-change", handleCustomChange);
    window.addEventListener("gemini-key-change", handleCustomChange);
    window.addEventListener("ai-key-change", handleCustomChange);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("groq-key-change", handleCustomChange);
      window.removeEventListener("gemini-key-change", handleCustomChange);
      window.removeEventListener("ai-key-change", handleCustomChange);
    };
  }, [refreshKey]);

  const setApiKey = useCallback((newKey) => {
    const trimmed = newKey ? String(newKey).trim() : "";
    if (trimmed.startsWith("AIza")) {
      saveGeminiKeyToStorage(trimmed);
      saveGroqKeyToStorage(trimmed);
    } else {
      saveGroqKeyToStorage(trimmed);
    }
    setApiKeyState(trimmed);
  }, []);

  const clearApiKey = useCallback(() => {
    saveGeminiKeyToStorage("");
    saveGroqKeyToStorage("");
    setApiKeyState("");
  }, []);

  const provider = detectProvider();
  const providerStatus = getProviderStatus();

  const value = {
    apiKey,
    groqKey: getGroqKey(),
    geminiKey: getGeminiKey(),
    setApiKey,
    setGroqKey: saveGroqKeyToStorage,
    setGeminiKey: saveGeminiKeyToStorage,
    clearApiKey,
    hasKey: Boolean(apiKey),
    hasUsableKey: Boolean(apiKey),
    provider,
    providerStatus,
    refreshKey,
  };

  return (
    <ApiKeyContext.Provider value={value}>
      {children}
    </ApiKeyContext.Provider>
  );
}

export function useApiKey() {
  const ctx = useContext(ApiKeyContext);
  if (!ctx) {
    const current = getActiveKey();
    return {
      apiKey: current,
      groqKey: getGroqKey(),
      geminiKey: getGeminiKey(),
      setApiKey: (k) => { saveGroqKeyToStorage(k); saveGeminiKeyToStorage(k); },
      setGroqKey: saveGroqKeyToStorage,
      setGeminiKey: saveGeminiKeyToStorage,
      clearApiKey: () => { saveGroqKeyToStorage(""); saveGeminiKeyToStorage(""); },
      hasKey: hasUsableKey(),
      hasUsableKey: hasUsableKey(),
      provider: detectProvider(),
      providerStatus: getProviderStatus(),
      refreshKey: () => {},
    };
  }
  return ctx;
}

