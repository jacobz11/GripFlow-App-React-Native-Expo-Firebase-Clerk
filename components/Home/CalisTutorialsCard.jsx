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

export default function CalisTutorialsCard({ tutorial }) {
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

        <View style={styles.contTxt}>
          <Text style={styles.txtName} numberOfLines={1} ellipsizeMode="tail">
            {tutorial.name}
          </Text>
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
  container: {
    width: "90%",
    alignSelf: "center",
    marginBottom: 10,
    position: "relative", // Added for overlay positioning
  },
  img1: {
    aspectRatio: 16 / 9,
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
    aspectRatio: 16 / 9,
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
    aspectRatio: 16 / 9,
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
  category: {
    color: Colors.PRIMARY,
  },
  contTxt: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 10,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    backgroundColor: "rgba(255, 255, 255, 0.6)",
    overflow: "hidden", // Important for rounded corners with blur
  },
  contCatLike: {
    alignItems: "flex-start",
    paddingLeft: 5,
  },
  txtName: {
    fontFamily: "outfit-bold",
    fontSize: 20,
    flex: 1,
    paddingVertical: 1,
  },
});
