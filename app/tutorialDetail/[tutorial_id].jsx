import {
  ActivityIndicator,
  ImageBackground,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../configs/FirebaseConfig";
import { Colors } from "../../constants/Colors";
import Intro from "../../components/TutorialDetails/Intro";
import Reviews from "../../components/TutorialDetails/Reviews";
import About from "../../components/TutorialDetails/About";
import { useTheme } from "../../utils/SettingsProvider";

export default function TutorialId() {
  const { tutorial_id } = useLocalSearchParams();
  const [tutorialDetail, setTutorialDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";

  const getTutorialDetailById = async () => {
    try {
      const docRef = doc(db, "CalisTutorials", tutorial_id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      }
      return null;
    } catch (error) {
      console.error("Error fetching tutorial:", error);
      return null;
    }
  };

  const refreshTutorialDetails = async () => {
    try {
      setLoading(true);
      const currentDetails = await getTutorialDetailById();
      if (!currentDetails) {
        setLoading(false);
        return;
      }
      setTutorialDetail(currentDetails);
    } catch (error) {
      console.error("Error refreshing tutorial details:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshTutorialDetails();
  }, [tutorial_id]);

  if (loading) {
    return (
      <ActivityIndicator
        size="large"
        color={isDarkMode ? "#fff" : Colors.PRIMARY}
        style={{ marginTop: "50%" }}
      />
    );
  }

  if (!tutorialDetail) {
    return null;
  }

  return (
    <ImageBackground
      source={isDarkMode ? Colors.dark.background : Colors.light.background}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <ScrollView
          style={isDarkMode && styles.containerDark}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Intro tutorialDetail={tutorialDetail} />
          <About tutorialDetail={tutorialDetail} />
          <Reviews tutorialDetail={tutorialDetail} />
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: "100%",
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  containerDark: {
    backgroundColor: Colors.dark.background,
  },
});
