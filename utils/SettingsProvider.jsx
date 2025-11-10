import React, { createContext, useState, useContext, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "react-native";

import english from "../languages/English";
import hebrew from "../languages/Hebrew";

const translations = { english, hebrew };

// Font families for each language
const fontFamilies = {
  hebrew: {
    regular: "heebo-regular",
    medium: "heebo-medium",
    bold: "heebo-bold",
  },
  english: {
    regular: "outfit",
    medium: "outfit-medium",
    bold: "outfit-bold",
  },
};

// Storage keys
const STORAGE_KEYS = {
  THEME_MODE: "themeMode",
  IS_AUTOMATIC: "isAutomaticTheme",
};

// Create the context
const ThemeContext = createContext();
const LanguageContext = createContext();

// Provider component
export const SettingsProvider = ({ children }) => {
  const deviceTheme = useColorScheme();
  const [theme, setTheme] = useState(deviceTheme);
  const [isAutomatic, setIsAutomatic] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  const [language, setLanguage] = useState("hebrew");
  const [isRtl, setIsRtl] = useState(true);
  const [strings, setStrings] = useState(translations.hebrew);
  const [fontFamily, setFontFamily] = useState(fontFamilies.hebrew);

  // Load theme settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await AsyncStorage.multiGet([
          STORAGE_KEYS.THEME_MODE,
          STORAGE_KEYS.IS_AUTOMATIC,
        ]);
        const savedTheme = settings[0][1];
        const savedIsAutomatic = settings[1][1];

        // Set isAutomatic state
        if (savedIsAutomatic !== null) {
          setIsAutomatic(savedIsAutomatic === "automatic");
        } else {
          // Default to automatic for new users
          setIsAutomatic(true);
          await AsyncStorage.setItem(STORAGE_KEYS.IS_AUTOMATIC, "automatic");
        }

        // Set theme based on automatic or manual setting
        if (savedIsAutomatic === "automatic") {
          setTheme(deviceTheme);
        } else if (savedTheme) {
          setTheme(savedTheme);
        } else {
          // If no theme saved, use device theme
          setTheme(deviceTheme);
          await AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, deviceTheme);
        }

        //languages - new user:
        const savedLanguage = await AsyncStorage.getItem("language");
        if (savedLanguage === null) {
          await AsyncStorage.setItem("language", "hebrew");
        } else {
          setLanguage(savedLanguage);
          setStrings(translations[savedLanguage]);
          setIsRtl(savedLanguage === "hebrew");
          setFontFamily(fontFamilies[savedLanguage]);
        }
      } catch (error) {
        console.error("Error loading theme settings:", error);
        // Fallback to defaults
        setTheme(deviceTheme);
        setIsAutomatic(true);
      } finally {
        setIsLoading(false);
      }
    };
    loadSettings();
  }, [deviceTheme]);

  // Update theme when device theme changes if automatic is enabled
  useEffect(() => {
    if (isAutomatic) {
      setTheme(deviceTheme);
    }
  }, [deviceTheme, isAutomatic]);

  // Switch theme function
  const switchTheme = async (mode) => {
    try {
      if (mode === "automatic") {
        setIsAutomatic(true);
        setTheme(deviceTheme);
        await AsyncStorage.multiSet([
          [STORAGE_KEYS.IS_AUTOMATIC, "automatic"],
          [STORAGE_KEYS.THEME_MODE, deviceTheme],
        ]);
      } else {
        setIsAutomatic(false);
        setTheme(mode);
        await AsyncStorage.multiSet([
          [STORAGE_KEYS.IS_AUTOMATIC, ""],
          [STORAGE_KEYS.THEME_MODE, mode],
        ]);
      }
    } catch (error) {
      console.error("Error saving theme settings:", error);
    }
  };

  const switchLanguage = async (newLanguage) => {
    try {
      setIsRtl(newLanguage === "hebrew");
      setLanguage(newLanguage);
      setStrings(translations[newLanguage]);
      setFontFamily(fontFamilies[newLanguage]); // Update font family when language changes
      await AsyncStorage.setItem("language", newLanguage);
    } catch (error) {
      console.error("An error occured while switch languages", error);
    }
  };

  // Context value
  const themeValues = {
    theme,
    isAutomatic,
    isLoading,
    switchTheme,
  };
  const languageValues = {
    language,
    isRtl,
    strings,
    fontFamily, // Export fontFamily
    switchLanguage,
  };

  return (
    <ThemeContext.Provider value={themeValues}>
      <LanguageContext.Provider value={languageValues}>
        {children}
      </LanguageContext.Provider>
    </ThemeContext.Provider>
  );
};

// Custom hook to use the theme context
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a SettingsProvider");
  }
  return context;
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a SettingsProvider");
  }
  return context;
};
