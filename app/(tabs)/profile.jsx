import { View, StyleSheet, ImageBackground } from "react-native";
import Text from "../../components/FontComponents/Text";
import { SafeAreaView } from "react-native-safe-area-context";
import UserIntro from "../../components/Profile/UserIntro";
import MenuList from "../../components/Profile/MenuList";
import { Colors } from "../../constants/Colors";
import { useLanguage, useTheme } from "../../utils/SettingsProvider";
import { StatusBar } from "expo-status-bar";

export default function Profile() {
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";
  const { isRtl, strings } = useLanguage();
  return (
    <ImageBackground
      source={isDarkMode ? Colors.dark.background : Colors.light.background}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <SafeAreaView
        style={[styles.safeArea, isDarkMode && styles.safeAreaDark]}
      >
        <StatusBar style={isDarkMode ? "light" : "dark"} />
        <View style={styles.container}>
          <Text
            weight={700}
            style={[
              styles.title,
              isDarkMode && styles.titleDark,
              isRtl && styles.titleHebrew,
            ]}
          >
            {strings.profile.title}
          </Text>
          <UserIntro isDarkMode={isDarkMode} />
          <MenuList isDarkMode={isDarkMode} />
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: "100%",
  },
  safeArea: {
    flex: 1,
    padding: 20,
    paddingTop: 35,
  },
  safeAreaDark: {
    backgroundColor: Colors.dark.background,
  },
  container: {
    flex: 1,
  },
  title: {
    fontSize: 30,
  },
  titleDark: {
    color: "#fff",
  },
  titleHebrew: {
    textAlign: "right",
  },
});
