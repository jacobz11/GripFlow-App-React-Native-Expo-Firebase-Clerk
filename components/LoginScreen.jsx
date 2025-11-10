import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import React from "react";
import * as WebBrowser from "expo-web-browser";
import { Colors } from "./../constants/Colors";
import { useWarmUpBrowser } from "./../hooks/useWarmUpBrowser";
import { useOAuth } from "@clerk/clerk-expo";
import { useLanguage, useTheme } from "@/utils/SettingsProvider";

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  useWarmUpBrowser();
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";
  const { isRtl, strings } = useLanguage();
  const { startOAuthFlow } = useOAuth({ strategy: "oauth_google" });

  const onPress = React.useCallback(async () => {
    try {
      const { createdSessionId, setActive } = await startOAuthFlow();
      if (createdSessionId) {
        setActive({ session: createdSessionId });
      } else {
        // Handle other cases
      }
    } catch (err) {
      console.error("OAuth error", err);
    }
  }, []);

  return (
    <SafeAreaView
      style={[styles.container, isDarkMode && styles.containerDark]}
    >
      <StatusBar style={isDarkMode ? "light" : "dark"} />
      <View style={styles.contentContainer}>
        <View style={styles.imageContainer}>
          <Image
            source={
              isDarkMode ? Colors.dark.background : Colors.light.background
            }
            style={[styles.image, isDarkMode && styles.imageDark]}
            resizeMode="cover"
          />
        </View>

        <View
          style={[
            styles.bottomContainer,
            isDarkMode && styles.bottomContainerDark,
          ]}
        >
          <View style={styles.textContainer}>
            <Text
              style={[styles.titleText, isDarkMode && styles.titleTextDark]}
            >
              {strings.loginScreen.title}
              <Text style={styles.highlightText}>GripFlow</Text>{" "}
            </Text>

            <Text
              style={[
                styles.subtitleText,
                isDarkMode && styles.subtitleTextDark,
              ]}
            >
              {strings.loginScreen.subText}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.button, isDarkMode && styles.buttonDark]}
            onPress={onPress}
          >
            <Image
              source={require("../assets/images/google.png")}
              style={styles.imgGog}
            />
            <Text
              style={[styles.buttonText, isDarkMode && styles.buttonTextDark]}
            >
              {strings.loginScreen.signIn}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.surface,
  },
  containerDark: {
    backgroundColor: Colors.dark.background2,
  },
  contentContainer: {
    flex: 1,
    justifyContent: "space-between",
  },
  imageContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 20,
  },
  image: {
    width: "100%",
    height: "100%",
    maxWidth: 185,
    maxHeight: 395,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: Colors.light.text,
  },
  imageDark: {
    borderColor: Colors.dark.border,
  },
  bottomContainer: {
    backgroundColor: Colors.light.surface,
    padding: 15,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: Colors.light.border,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    alignItems: "center",
  },
  bottomContainerDark: {
    backgroundColor: Colors.dark.background2,
    borderColor: Colors.dark.border,
  },
  textContainer: {
    marginBottom: 20,
  },
  titleText: {
    fontSize: 22,
    fontFamily: "outfit-bold",
    textAlign: "center",
    marginBottom: 10,
    color: Colors.light.text,
  },
  titleTextDark: {
    color: Colors.dark.text,
  },
  highlightText: {
    color: Colors.PRIMARY,
  },
  subtitleText: {
    fontSize: 18,
    fontFamily: "outfit",
    textAlign: "center",
    color: Colors.GRAY,
    paddingHorizontal: 20,
  },
  subtitleTextDark: {
    color: Colors.dark.textSecondary,
  },
  imgGog: {
    width: 30,
    height: 30,
  },
  button: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 99,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    justifyContent: "center",
    width: "72%",
    borderWidth: 1,
    borderColor: Colors.GRAY,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buttonDark: {
    backgroundColor: Colors.dark.surface,
    borderColor: Colors.dark.border,
    shadowColor: "#fff",
    shadowOpacity: 0.1,
  },
  buttonText: {
    fontFamily: "outfit",
    fontSize: 20,
    color: Colors.light.text,
  },
  buttonTextHebrew: {},
  buttonTextDark: {
    color: Colors.dark.text,
  },
});
