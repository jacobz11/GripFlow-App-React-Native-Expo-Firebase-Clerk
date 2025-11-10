import {
  View,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
} from "react-native";
import Text from "../../components/FontComponents/Text";
import { Colors } from "../../constants/Colors";
import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { useLanguage, useTheme } from "../../utils/SettingsProvider";

export default function Settings() {
  const { theme, isAutomatic, switchTheme } = useTheme();
  const isDarkMode = theme === "dark";
  const { language, isRtl, strings, switchLanguage } = useLanguage();

  return (
    <ImageBackground
      source={isDarkMode ? Colors.dark.background : Colors.light.background}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={[styles.container, isDarkMode && styles.containerDark]}>
        <StatusBar style={isDarkMode ? "light" : "dark"} />
        <Text
          weight={700}
          style={[
            styles.title,
            isDarkMode && styles.titleDark,
            isRtl && styles.titleHebrew,
          ]}
        >
          {strings.settings.title}
        </Text>

        <View style={[styles.card, isDarkMode && styles.cardDark]}>
          <Text
            weight={500}
            style={[
              styles.sectionTitle,
              isDarkMode && styles.sectionTitleDark,
              isRtl && styles.sectionTitleHebrew,
            ]}
          >
            {strings.settings.appearance}
          </Text>

          <View style={styles.themeSelector}>
            <TouchableOpacity
              style={[
                styles.themeButton,
                isAutomatic && styles.activeTheme,
                isRtl && styles.themeButtonHebrew,
              ]}
              onPress={() => switchTheme("automatic")}
            >
              <Ionicons
                name="contrast"
                size={24}
                color={isAutomatic ? "#fff" : "#000"}
              />
              <Text
                weight={isAutomatic && 500}
                style={[styles.themeText, isAutomatic && styles.activeText]}
              >
                {strings.settings.automatic}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.themeButton,
                theme === "light" && !isAutomatic && styles.activeTheme,
                isRtl && styles.themeButtonHebrew,
              ]}
              onPress={() => switchTheme("light")}
            >
              <Ionicons
                name="sunny-outline"
                size={24}
                color={theme === "light" && !isAutomatic ? "#fff" : "#000"}
              />
              <Text
                weight={theme === "light" && !isAutomatic && 500}
                style={[
                  styles.themeText,
                  theme === "light" && !isAutomatic && styles.activeText,
                ]}
              >
                {strings.settings.lightMode}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.themeButton,
                theme === "dark" && !isAutomatic && styles.activeTheme,
                isRtl && styles.themeButtonHebrew,
              ]}
              onPress={() => switchTheme("dark")}
            >
              <Ionicons
                name="moon-outline"
                size={24}
                color={theme === "dark" && !isAutomatic ? "#fff" : "#000"}
              />
              <Text
                weight={theme === "dark" && !isAutomatic && 500}
                style={[
                  styles.themeText,
                  theme === "dark" && !isAutomatic && styles.activeText,
                ]}
              >
                {strings.settings.darkMode}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <View
          style={[
            styles.card,
            isDarkMode && styles.cardDark,
            { marginTop: 20 },
          ]}
        >
          <Text
            weight={500}
            style={[
              styles.sectionTitle,
              isDarkMode && styles.sectionTitleDark,
              isRtl && styles.sectionTitleHebrew,
            ]}
          >
            {strings.settings.language}
          </Text>

          <View style={styles.themeSelector}>
            <TouchableOpacity
              style={[
                styles.themeButton,
                language === "hebrew" && styles.activeTheme,
                isRtl && styles.themeButtonHebrew,
              ]}
              onPress={() => switchLanguage("hebrew")}
            >
              <Text style={{ fontSize: 24 }}>🇮🇱</Text>
              <Text
                weight={language === "hebrew" && 500}
                style={[
                  styles.themeText,
                  language === "hebrew" && styles.activeText,
                ]}
              >
                {strings.settings.hebrew}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.themeButton,
                language === "english" && styles.activeTheme,
                isRtl && styles.themeButtonHebrew,
              ]}
              onPress={() => switchLanguage("english")}
            >
              <Text style={{ fontSize: 24 }}>🇺🇸</Text>
              <Text
                weight={language === "english" && 500}
                style={[
                  styles.themeText,
                  language === "english" && styles.activeText,
                ]}
              >
                {strings.settings.english}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: "100%",
  },
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 35,
  },
  containerDark: {
    backgroundColor: Colors.dark.background,
  },
  title: {
    fontSize: 30,
    marginBottom: 20,
  },
  titleDark: {
    color: Colors.dark.text,
  },
  titleHebrew: {
    textAlign: "right",
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 15,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  cardDark: {
    backgroundColor: Colors.dark.surface,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  sectionTitle: {
    fontSize: 20,
    marginBottom: 16,
  },
  sectionTitleDark: {
    color: Colors.dark.text,
  },
  sectionTitleHebrew: {
    textAlign: "right",
  },
  themeSelector: {
    flexDirection: "column",
    justifyContent: "space-between",
    gap: 10,
  },
  themeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    backgroundColor: "#f8f9fa",
  },
  themeButtonHebrew: {
    flexDirection: "row-reverse",
  },
  activeTheme: {
    backgroundColor: Colors.PRIMARY,
    borderColor: Colors.PRIMARY,
  },
  themeText: {
    fontSize: 17,
    letterSpacing: 0.5,
  },
  activeText: {
    color: "#fff",
  },
});
