import {
  View,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
} from "react-native";
import Text from "../../components/FontComponents/Text";
import { useEffect, useState } from "react";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { db } from "../../configs/FirebaseConfig";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Colors } from "../../constants/Colors";
import { useLanguage, useTheme } from "../../utils/SettingsProvider";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useUser } from "@clerk/clerk-expo";
import CalisTutorials from "../../components/Home/CalisTutorials";
import { MaterialIcons } from "@expo/vector-icons";

export default function AllTutorials() {
  const [tutorialList, setTutorialList] = useState([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";
  const params = useLocalSearchParams();
  const { param } = params;
  const { user } = useUser();
  const { isRtl, strings } = useLanguage();

  useEffect(() => {
    GetUserTutorial();
  }, []);

  // Fetch Tutorials Created by the User
  const GetUserTutorial = async () => {
    setLoading(true);
    setTutorialList([]); // Reset list before fetching new data
    try {
      let q = "";
      let processedTutorials = [];

      if (param === "all") {
        q = query(
          collection(db, "CalisTutorials"),
          orderBy("createdAt", "desc") // Order by creation date, newest first
        );
        const querySnapShot = await getDocs(q);
        processedTutorials = querySnapShot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
      } else if (param === "saved") {
        q = query(
          collection(db, "Saved"),
          where("userEmail", "==", user?.primaryEmailAddress?.emailAddress),
          orderBy("createdAt", "desc") // Order by creation date, newest first
        );
        const querySnapShot = await getDocs(q);
        processedTutorials = querySnapShot.docs.map((doc) => {
          const savedData = doc.data();
          return {
            id: savedData.saveID, // Use the original tutorial ID
            name: savedData.name,
            category: savedData.category,
            videoUrl: savedData.videoUrl,
            imageUrl: savedData.imageUrl,
            createdAt: savedData.createdAt,
          };
        });
      } else if (param === "like") {
        q = query(
          collection(db, "Likes"),
          orderBy("createdAt", "desc"),
          where("userEmail", "==", user?.primaryEmailAddress?.emailAddress)
        );
        const querySnapShot = await getDocs(q);
        // For liked tutorials, we need to transform the data structure
        // The Likes collection stores tutorial data directly
        processedTutorials = querySnapShot.docs.map((doc) => {
          const likeData = doc.data();
          return {
            id: likeData.likeID, // Use the original tutorial ID
            name: likeData.name,
            category: likeData.category,
            videoUrl: likeData.videoUrl,
            imageUrl: likeData.imageUrl,
            // Add any other fields you need
            createdAt: likeData.createdAt,
          };
        });
      }

      setTutorialList(processedTutorials);
    } catch (error) {
      console.error("Error fetching tutorials:", error);
    } finally {
      setLoading(false);
    }
  };

  const getPageTitle = () => {
    switch (param) {
      case "all":
        return strings.allTutorials.all;
      case "saved":
        return strings.allTutorials.saved;
      case "like":
        return strings.allTutorials.like;
      default:
        return "Tutorials";
    }
  };

  // Show simple empty state for saved and liked pages when list is empty
  const showSimpleEmptyState =
    (param === "saved" || param === "like") &&
    tutorialList.length === 0 &&
    !loading;

  const getEmptyStateMessage = () => {
    if (param === "saved") {
      return isRtl
        ? "לא שמרת עדיין מדריכים"
        : "You didn't save any tutorials yet";
    } else if (param === "like") {
      return isRtl
        ? "לא אהבת עדיין מדריכים"
        : "You didn't like any tutorials yet";
    }
    return "";
  };

  return (
    <ImageBackground
      source={isDarkMode ? Colors.dark.background : Colors.light.background}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={[styles.container, isDarkMode && styles.containerDark]}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <Ionicons
              name="arrow-back-circle"
              size={40}
              color={Colors.PRIMARY}
            />
          </TouchableOpacity>
          <Text
            weight={700}
            style={[styles.title, isDarkMode && styles.titleDark]}
          >
            {getPageTitle()}
          </Text>
        </View>

        {showSimpleEmptyState ? (
          <View style={styles.simpleEmptyContainer}>
            <MaterialIcons
              name={param === "saved" ? "bookmark-border" : "favorite-border"}
              size={80}
              color={isDarkMode ? Colors.dark.textSecondary : "black"}
            />
            <Text
              style={[
                styles.simpleEmptyText,
                isDarkMode && styles.simpleEmptyTextDark,
              ]}
            >
              {getEmptyStateMessage()}
            </Text>
          </View>
        ) : (
          <CalisTutorials
            tutorialList={tutorialList}
            isHome={false}
            onRefreshCallback={GetUserTutorial}
          />
        )}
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
    paddingTop: 35,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  containerDark: {
    backgroundColor: Colors.dark.background,
  },
  backBtn: {
    position: "absolute",
    left: 10,
  },
  title: {
    fontSize: 25,
    // fontFamily: "outfit-bold",
    textAlign: "center",
  },
  titleDark: {
    color: Colors.dark.text,
  },
  simpleEmptyContainer: {
    width: "55%",
    alignSelf: "center",
    top: "35%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderRadius: 10,
    borderColor: Colors.light.border,
  },
  simpleEmptyText: {
    fontSize: 20,
    fontFamily: "outfit-medium",
    textAlign: "center",
  },
  simpleEmptyTextDark: {
    color: Colors.dark.textSecondary,
  },
});
