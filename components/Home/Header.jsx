import { View, Image, StyleSheet } from "react-native";
import Text from "../FontComponents/Text";
import { useUser } from "@clerk/clerk-expo";
import { useLanguage, useTheme } from "../../utils/SettingsProvider";

export default function Header() {
  const { user } = useUser();
  const { strings } = useLanguage();
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";
  return (
    <View style={styles.container}>
      <View style={styles.logoCont}>
        <Image
          source={require("../../assets/images/logo.png")}
          style={styles.logo}
        />
      </View>
      <View style={styles.headerContainer}>
        <View>
          <Text style={[styles.welcome, isDarkMode && styles.welcomeDark]}>
            {strings.home.welcome}
          </Text>
          <Text
            weight={500}
            style={[styles.nameStyle, isDarkMode && styles.nameStyleDark]}
          >
            {user?.fullName}
          </Text>
        </View>
        <Image source={{ uri: user?.imageUrl }} style={styles.img1}></Image>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingTop: 34,
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 99,
    resizeMode: "stretch",
    backgroundColor: "#fff",
  },
  logoCont: {
    padding: 5,
    backgroundColor: "#fff",
    borderRadius: 99,
  },
  img1: {
    width: 35,
    height: 35,
    borderRadius: 99,
  },
  headerContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  nameStyle: {
    fontSize: 16,
  },
  nameStyleDark: {
    color: "#fff",
  },
  welcome: {
    fontSize: 15,
  },
  welcomeDark: {
    color: "#fff",
  },
});
