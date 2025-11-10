import { View, StyleSheet, ImageBackground } from "react-native";
import Header from "../../components/Home/Header";
import CalisTutorials from "../../components/Home/CalisTutorials";
import { Colors } from "../../constants/Colors";
import { StatusBar } from "expo-status-bar";
import { useTheme } from "../../utils/SettingsProvider";

export default function home() {
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";

  return (
    <ImageBackground
      source={isDarkMode ? Colors.dark.background : Colors.light.background}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={[styles.container, isDarkMode && styles.containerDark]}>
        <StatusBar style={isDarkMode ? "light" : "dark"} />
        <Header />
        {/* Pass null tutorialList and home pageType to fetch all tutorials */}
        <CalisTutorials tutorialList={null} isHome={true} />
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

    // backgroundColor: "#c1d3fe",
  },
  containerDark: {
    backgroundColor: Colors.dark.background,
  },
});
