import React, { createContext, useState, useContext, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Create the context
const LanguageContext = createContext();

// Provider component
export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState("hebrew");
  // Load theme settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await AsyncStorage.getItem("language");
        console.log(settings);
        const savedLanguage = settings;

        // Set isAutomatic state
        if (savedLanguage === null) {
          setLanguage("hebrew");
          await AsyncStorage.setItem("language", "hebrew");
        }
      } catch (error) {
        console.error("Error loading theme settings:", error);
      }
    };
    loadSettings();
  }, [language]);

  // Switch theme function
  const switchLanguage = async (newLanguage) => {
    try {
      setLanguage(newLanguage);
      await AsyncStorage.setItem("language", newLanguage);
    } catch (error) {
      console.error("Error saving theme settings:", error);
    }
  };

  // Context value
  const value = {
    language,
    switchLanguage,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use the theme context
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
