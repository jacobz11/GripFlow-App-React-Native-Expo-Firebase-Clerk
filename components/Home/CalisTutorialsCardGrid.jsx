import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import Text from "../FontComponents/Text";
import { useState } from "react";
import { Colors } from "../../constants/Colors";
import { useRouter } from "expo-router";
import { useLanguage, useTheme } from "../../utils/SettingsProvider";
import TranslateCategory from "../../languages/TranslateCategory";

export default function CalisTutorialsCardGrid({ tutorial }) {
  const router = useRouter();
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const { isRtl } = useLanguage();

  const handleImageLoad = () => {
    setImageLoading(false);
  };

  const handleImageError = () => {
    setImageLoading(false);
    setImageError(true);
  };

  return (
    <TouchableOpacity
      onPress={() => router.push("/tutorialDetail/" + tutorial?.id)}
      style={styles.mainContainer}
    >
      <View style={styles.container}>
        {/* Loading/Error overlay */}
        {imageLoading && (
          <View style={styles.loadingOverlay}>
            <View style={[styles.shimmer, isDarkMode && styles.shimmerDark]} />
            <ActivityIndicator
              size="small"
              color={Colors.PRIMARY}
              style={styles.loadingIndicator}
            />
          </View>
        )}

        {imageError && (
          <View style={styles.errorOverlay}>
            <Text style={styles.errorText}>Failed to load</Text>
          </View>
        )}

        <Image
          source={{ uri: tutorial?.imageUrl }}
          style={[styles.img1, imageLoading && styles.hiddenImage]}
          onLoad={handleImageLoad}
          onError={handleImageError}
        />
        <View style={styles.contTitle}>
          <Text style={styles.txtName} numberOfLines={1} ellipsizeMode="tail">
            {tutorial.name}
          </Text>
        </View>

        <View style={styles.contCategory}>
          <Text weight={700} style={styles.category}>
            {isRtl
              ? TranslateCategory({ category: tutorial?.category })
              : tutorial?.category}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    paddingVertical: 5, // Only vertical padding now
  },
  container: {
    borderRadius: 25,
    position: "relative", // Added for overlay positioning
  },
  img1: {
    aspectRatio: 3 / 4,
    borderRadius: 25,
    resizeMode: "cover",
  },
  hiddenImage: {
    opacity: 0,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    aspectRatio: 3 / 4,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  shimmer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#f0f0f0",
    borderRadius: 25,
  },
  shimmerDark: {
    backgroundColor: "#2a2a2a",
  },
  loadingIndicator: {
    position: "absolute",
  },
  errorOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    aspectRatio: 3 / 4,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    zIndex: 1,
  },
  errorText: {
    color: Colors.GRAY,
    fontSize: 12,
  },
  contCategory: {
    width: "100%",
    paddingVertical: 2,
    position: "absolute",
    alignSelf: "center",
    backgroundColor: "rgba(255,255,255,0.6)",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    overflow: "hidden",
  },
  category: {
    textAlign: "center",
    color: Colors.PRIMARY,
    fontSize: 15,
  },
  contTitle: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(255,255,255,0.6)",
    width: "100%",
    alignSelf: "center",
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    overflow: "hidden",
  },
  txtName: {
    fontFamily: "outfit-bold",
    textAlign: "center",
    fontSize: 18, // Slightly smaller for grid layout
    flex: 1,
    paddingHorizontal: 10,
  },
});
