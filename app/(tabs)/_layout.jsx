import { Tabs } from "expo-router";
import { Colors } from "./../../constants/Colors";
import { useTheme } from "../../utils/SettingsProvider";
import { BlurView } from "expo-blur";
import { Image, Platform, StyleSheet, Animated } from "react-native";
import { useEffect, useRef } from "react";

// Animated Icon Component
function AnimatedTabIcon({ source, color, focused }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (focused) {
      Animated.spring(scaleAnim, {
        toValue: 1.25,
        friction: 3,
        tension: 80,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 80,
        useNativeDriver: true,
      }).start();
    }
  }, [focused]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Image source={source} style={[styles.icon, { tintColor: color }]} />
    </Animated.View>
  );
}

export default function TabLayout() {
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: Colors.PRIMARY,
          tabBarInactiveTintColor: isDarkMode ? "#fff" : "#000",
          tabBarShowLabel: false,
          tabBarStyle: {
            position: "absolute",
            elevation: 0,
            backgroundColor: isDarkMode
              ? "rgba(0,0,0,0.6)"
              : "rgba(255,255,255,0.6)",
            borderTopWidth: 0,
            height: Platform.OS === "android" ? 55 : 65,
            paddingBottom: Platform.OS === "android" ? 15 : 25,
            paddingTop: 5,
          },
          tabBarBackground: () => (
            <BlurView
              intensity={100}
              experimentalBlurMethod="dimezisBlurView"
              style={{
                flex: 1,
              }}
            />
          ),
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon
                source={require("../../assets/icons/home.png")}
                color={color}
                focused={focused}
                style={styles.iconHome}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon
                source={require("../../assets/icons/profile.png")}
                color={color}
                focused={focused}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            tabBarIcon: ({ color, focused }) => (
              <AnimatedTabIcon
                source={require("../../assets/icons/settings.png")}
                color={color}
                focused={focused}
              />
            ),
          }}
        />
      </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 25,
    height: 25,
  },
  iconHome: {
    width: 23,
    height: 23,
  },
});
