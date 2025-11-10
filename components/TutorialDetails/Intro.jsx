import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Share,
  Pressable,
} from "react-native";
import Text from "../FontComponents/Text";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState, useCallback, useRef } from "react";
import { Colors } from "../../constants/Colors";
import { useFocusEffect, useRouter } from "expo-router";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AntDesign from "@expo/vector-icons/AntDesign";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { db, storage } from "../../configs/FirebaseConfig";
import { useUser } from "@clerk/clerk-expo";
import Toast from "react-native-toast-message";
import LottieView from "lottie-react-native";
import { useLanguage, useTheme } from "../../utils/SettingsProvider";
import TranslateCategory from "../../languages/TranslateCategory";
//Video related imports
import { useVideoPlayer, VideoView } from "expo-video";
import { deleteObject, ref } from "firebase/storage";

export default function Intro({ tutorialDetail }) {
  const router = useRouter();
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [like, setLike] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const animation = useRef(null);
  const animationSaved = useRef(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isAnimatingSaved, setIsAnimatingSaved] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";
  const { isRtl, strings } = useLanguage();

  const player = useVideoPlayer(tutorialDetail?.videoUrl, (player) => {
    player.loop = true;
  });

  useEffect(() => {
    onLike();
    onSave();
    onAnimationFinish();
    onAnimationFinishSaved();
  }, []);

  useFocusEffect(
    useCallback(() => {
      onNumLikesCheck();
      GetAdminEmailsList();
    }, [])
  );

  const GetAdminEmailsList = async () => {
    try {
      const q = query(
        collection(db, "Admins"),
        where("email", "==", user?.primaryEmailAddress.emailAddress)
      );
      const querySnapShot = await getDocs(q);
      const admins = querySnapShot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setIsAdmin(admins.length > 0);
    } catch (error) {
      console.error("Error checking admin status:", error);
      setIsAdmin(false);
    }
  };

  const onDelete = () => {
    Alert.alert(strings.alert.delete, strings.alert.warning, [
      {
        text: strings.alert.btnCancel,
        style: "cancel",
      },
      {
        text: strings.alert.btnDelete,
        style: "destructive",
        onPress: DeleteTutorial,
      },
    ]);
  };

  const onNumLikesCheck = async () => {
    try {
      const likesRef = collection(db, "Likes");
      const q = query(likesRef, where("likeID", "==", tutorialDetail?.id));
      const querySnapshot = await getDocs(q);
      const numLikes = querySnapshot.size;
      setLikesCount(numLikes);
      return numLikes;
    } catch (error) {
      console.error("Error counting likes:", error);
      return 0;
    }
  };

  const onNumSavedCheck = async () => {
    try {
      const savedRef = collection(db, "Saved");
      const q = query(savedRef, where("saveID", "==", tutorialDetail?.id));
      const querySnapshot = await getDocs(q);
      const numSaved = querySnapshot.size;
      setSavedCount(numSaved);
      return numSaved;
    } catch (error) {
      console.error("Error counting saved:", error);
      return 0;
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000000000) return (num / 1000000000).toFixed(1) + "B";
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
  };

  const LIKE_FRAMES = {
    start: 17,
    end: 67,
  };
  const UNLIKE_FRAMES = {
    start: 109,
    end: 160,
  };

  const SAVE_FRAMES = {
    start: 2,
    end: 40,
  };
  const UNSAVE_FRAMES = {
    start: 53,
    end: 91,
  };

  // Handle animation completion
  const onAnimationFinish = () => {
    setIsAnimating(false);
  };

  const onAnimationFinishSaved = () => {
    setIsAnimatingSaved(false);
  };

  const playLikeAnimation = () => {
    setIsAnimating(true);
    if (!like) {
      // Playing like animation
      animation.current?.play(LIKE_FRAMES.start, LIKE_FRAMES.end);
    } else {
      // Playing unlike animation
      animation.current?.play(UNLIKE_FRAMES.start, UNLIKE_FRAMES.end);
    }
  };

  const playSavedAnimation = () => {
    setIsAnimatingSaved(true);
    if (!saved) {
      // Playing like animation
      animationSaved.current?.play(SAVE_FRAMES.start, SAVE_FRAMES.end);
    } else {
      // Playing unlike animation
      animationSaved.current?.play(UNSAVE_FRAMES.start, UNSAVE_FRAMES.end);
    }
  };

  const onPressedLike = async () => {
    if (loading || isAnimating) return;
    setLoading(true);
    playLikeAnimation();

    try {
      if (!like) {
        await setDoc(doc(db, "Likes", Date.now().toString()), {
          name: tutorialDetail?.name,
          category: tutorialDetail?.category,
          videoUrl: tutorialDetail?.videoUrl,
          imageUrl: tutorialDetail?.imageUrl,
          userEmail: user?.primaryEmailAddress?.emailAddress,
          likeID: tutorialDetail?.id,
          createdAt: new Date(),
        });
        Toast.show({
          type: "success",
          text1: strings.toast.liked,
        });
      } else {
        const q = query(
          collection(db, "Likes"),
          where("userEmail", "==", user?.primaryEmailAddress?.emailAddress),
          where("likeID", "==", tutorialDetail?.id)
        );
        const querySnapShot = await getDocs(q);
        const deletePromises = querySnapShot.docs.map((doc) =>
          deleteDoc(doc.ref)
        );
        await Promise.all(deletePromises);
      }
      await onLike();
    } catch (error) {
      console.error("Error toggling like:", error);
      Toast.show({
        type: "error",
        text1: strings.toast.likedFailed,
      });
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  //on Saved start
  const onPressedSaved = async () => {
    if (loadingSaved || isAnimatingSaved) return;
    setLoadingSaved(true);
    playSavedAnimation();

    try {
      if (!saved) {
        await setDoc(doc(db, "Saved", Date.now().toString()), {
          name: tutorialDetail?.name,
          category: tutorialDetail?.category,
          videoUrl: tutorialDetail?.videoUrl,
          imageUrl: tutorialDetail?.imageUrl,
          userEmail: user?.primaryEmailAddress?.emailAddress,
          saveID: tutorialDetail?.id,
          createdAt: new Date(),
        });
        Toast.show({
          type: "success",
          text1: strings.toast.saved,
        });
      } else {
        const q = query(
          collection(db, "Saved"),
          where("userEmail", "==", user?.primaryEmailAddress?.emailAddress),
          where("saveID", "==", tutorialDetail?.id)
        );
        const querySnapShot = await getDocs(q);
        const deletePromises = querySnapShot.docs.map((doc) =>
          deleteDoc(doc.ref)
        );
        await Promise.all(deletePromises);
      }
      await onSave();
    } catch (error) {
      console.error("Error toggling save:", error);
      Toast.show({
        type: "error",
        text1: strings.toast.savedFailed,
      });
      setLoadingSaved(false);
    } finally {
      setLoadingSaved(false);
    }
  };
  //on Saved end

  const onLike = async () => {
    try {
      const q = query(
        collection(db, "Likes"),
        where("userEmail", "==", user?.primaryEmailAddress?.emailAddress),
        where("likeID", "==", tutorialDetail?.id)
      );
      const querySnapShot = await getDocs(q);
      setLike(querySnapShot.docs.length > 0);
      querySnapShot.docs.length > 0
        ? animation.current?.play(LIKE_FRAMES.end, LIKE_FRAMES.end)
        : animation.current?.play(UNLIKE_FRAMES.end, UNLIKE_FRAMES.end);
      onAnimationFinish();
      await onNumLikesCheck();
    } catch (error) {
      console.error("Error checking like status:", error);
    }
  };

  const onSave = async () => {
    try {
      const q = query(
        collection(db, "Saved"),
        where("userEmail", "==", user?.primaryEmailAddress?.emailAddress),
        where("saveID", "==", tutorialDetail?.id)
      );
      const querySnapShot = await getDocs(q);
      setSaved(querySnapShot.docs.length > 0);
      querySnapShot.docs.length > 0
        ? animationSaved.current?.play(SAVE_FRAMES.end, SAVE_FRAMES.end)
        : animationSaved.current?.play(UNSAVE_FRAMES.end, UNSAVE_FRAMES.end);
      onAnimationFinishSaved();
      await onNumSavedCheck();
    } catch (error) {
      console.error("Error checking save status:", error);
    }
  };

  /* ************************ End likes events *********** */
  const onShare = async () => {
    try {
      await Share.share({
        message: `Check out this tutorial on GripFlow: ${tutorialDetail?.name}\n\nDownload the app now!`,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const DeleteTutorial = async () => {
    try {
      await deleteDoc(doc(db, "CalisTutorials", tutorialDetail?.id));
      // image delete
      const imageRef = ref(storage, tutorialDetail?.imageUrl);
      deleteObject(imageRef).catch((error) => {
        console.log("Failed to delete image: ", error);
      });
      // image delete end
      // video delete
      const videoRef = ref(storage, tutorialDetail?.videoUrl);
      deleteObject(videoRef).catch((error) => {
        console.log("Failed to delete video: ", error);
      });
      // video delete end

      const q = query(
        collection(db, "Likes"),
        where("likeID", "==", tutorialDetail?.id)
      );
      const querySnapshot = await getDocs(q);
      const deletePromises = querySnapshot.docs.map((doc) =>
        deleteDoc(doc.ref)
      );
      const q2 = query(
        collection(db, "Saved"),
        where("saveID", "==", tutorialDetail?.id)
      );
      const querySnapshot2 = await getDocs(q2);
      const deletePromises2 = querySnapshot2.docs.map((doc) =>
        deleteDoc(doc.ref)
      );
      await Promise.all(deletePromises);
      await Promise.all(deletePromises2);

      Toast.show({
        type: "success",
        text1: strings.toast.deleted,
      });
      router.back();
    } catch (error) {
      console.error("Error deleting tutorial:", error);
      Toast.show({
        type: "error",
        text1: strings.toast.deletedFailed,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.videoContainer}>
        <View
          style={{
            width: "100%",
            alignItems: "flex-end",
            position: "absolute",
            zIndex: 1,
            padding: 4,
            opacity: 0.75,
          }}
        >
          <TouchableOpacity onPress={() => router.back()}>
            <AntDesign name="close-circle" size={28} color={Colors.PRIMARY} />
          </TouchableOpacity>
        </View>
        <VideoView
          style={styles.video}
          nativeControls
          player={player}
          fullscreenOptions={{ enabled: true }}
          allowsPictureInPicture
        />
      </View>

      <View
        style={[
          styles.contentContainer,
          isDarkMode && styles.contentContainerDark,
        ]}
      >
        <View style={styles.titleSection}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, isDarkMode && styles.titleDark]}>
              {tutorialDetail?.name}
            </Text>
            {isAdmin && (
              <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
                <MaterialIcons
                  name="delete-outline"
                  size={24}
                  color="#FF3B30"
                />
              </TouchableOpacity>
            )}
          </View>

          <View style={[styles.categoryRow, isRtl && styles.categoryRowHebrew]}>
            <View style={styles.categoryChip}>
              <Text weight={500} style={styles.categoryText}>
                {/*tutorialDetail?.category*/}
                {isRtl
                  ? TranslateCategory({ category: tutorialDetail?.category })
                  : tutorialDetail?.category}
              </Text>
            </View>
            <View style={styles.actionButtons}>
              <Pressable
                onPress={onPressedLike}
                disabled={loading || isAnimating}
                style={[styles.actionButton, like && styles.actionButtonActive]}
              >
                <LottieView
                  autoPlay={false}
                  ref={animation}
                  style={styles.lottieView}
                  loop={false}
                  source={require("./../../assets/animations/like.json")}
                />
              </Pressable>
              <Pressable
                onPress={onPressedSaved}
                disabled={loadingSaved || isAnimatingSaved}
                style={[
                  styles.actionButton,
                  saved && styles.actionButtonActive,
                ]}
              >
                <LottieView
                  autoPlay={false}
                  ref={animationSaved}
                  style={styles.lottieViewSaved}
                  loop={false}
                  source={require("./../../assets/animations/saved.json")}
                />
              </Pressable>
              <TouchableOpacity onPress={onShare} style={styles.actionButton}>
                <MaterialIcons name="share" size={24} color={Colors.PRIMARY} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={[styles.statsSection, isRtl && styles.statsSectionHebrew]}>
          <View style={[styles.statItem, isRtl && styles.statItemHebrew]}>
            <MaterialIcons
              name="favorite"
              size={20}
              color={isDarkMode ? Colors.dark.textSecondary : Colors.GRAY}
            />
            <View
              style={[styles.statTextCont, isRtl && styles.statTextContHebrew]}
            >
              <Text
                style={[styles.statText, isDarkMode && styles.statTextDark]}
              >
                {formatNumber(likesCount)}
              </Text>
              <Text
                style={[styles.statText, isDarkMode && styles.statTextDark]}
              >
                {likesCount === 1 ? strings.intro.like : strings.intro.likes}
              </Text>
            </View>
          </View>
          <View style={styles.statDivider} />
          <View style={[styles.statItem, isRtl && styles.statItemHebrew]}>
            <MaterialIcons
              name="access-time"
              size={20}
              color={isDarkMode ? Colors.dark.textSecondary : Colors.GRAY}
            />
            <Text style={[styles.statText, isDarkMode && styles.statTextDark]}>
              {new Date(
                tutorialDetail?.createdAt?.toDate()
              ).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <View style={styles.creatorSection}>
          <View style={[styles.creatorInfo, isRtl && styles.creatorInfoHebrew]}>
            <Text
              style={[
                styles.creatorLabel,
                isDarkMode && styles.creatorLabelDark,
              ]}
            >
              {strings.intro.created} <Text style={{ color: "#eee" }}>|</Text>
            </Text>
            <Text
              style={[styles.creatorName, isDarkMode && styles.creatorNameDark]}
            >
              {tutorialDetail?.username}
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: "100%",
  },
  container: {
    flex: 1,
  },
  video: {
    width: "100%",
    height: 202.5,
  },
  videoContainer: {
    width: "100%",
  },
  contentContainer: {
    backgroundColor: "#fff",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    padding: 15,
    flex: 1,
    borderWidth: 1,
    borderLeftColor: Colors.light.border,
    borderRightColor: Colors.light.border,
    borderBottomColor: Colors.light.border,
    marginBottom: -5,
  },
  contentContainerDark: {
    backgroundColor: Colors.dark.surface,
    borderWidth: 1,
    borderLeftColor: Colors.dark.border,
    borderRightColor: Colors.dark.border,
    borderBottomColor: Colors.dark.border,
  },
  titleSection: {
    paddingBottom: 10,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingBottom: 10,
  },
  title: {
    fontSize: 20,
    fontFamily: "outfit-bold",
    color: "#000",
    flex: 1,
    marginRight: 10,
  },
  titleDark: {
    color: Colors.dark.text,
  },
  deleteButton: {
    paddingRight: 4,
  },
  categoryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryRowHebrew: {
    flexDirection: "row-reverse",
  },
  categoryChip: {
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryText: {
    color: "#fff",
    fontSize: 15,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 16,
  },
  actionButton: {
    padding: 8,
    borderRadius: 99,
    backgroundColor: "#f6f6f6",
  },
  actionButtonActive: {
    backgroundColor: "#FFE5E5",
  },
  statsSection: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#eee",
    marginTop: 8,
  },
  statsSectionHebrew: {
    flexDirection: "row-reverse",
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statItemHebrew: {
    flexDirection: "row-reverse",
  },
  statText: {
    color: Colors.GRAY,
    fontSize: 15,
  },
  statTextCont: {
    flexDirection: "row",
    gap: 5,
  },
  statTextContHebrew: {
    flexDirection: "row-reverse",
  },
  statTextDark: {
    color: Colors.dark.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 20,
    backgroundColor: "#eee",
    marginHorizontal: 16,
  },
  statDividerDark: {
    backgroundColor: Colors.dark.border,
  },
  creatorSection: {
    marginTop: 16,
  },
  creatorInfo: {
    flexDirection: "row",
    gap: 5,
  },
  creatorInfoHebrew: {
    flexDirection: "row-reverse",
  },
  creatorLabel: {
    fontSize: 16,
    color: Colors.GRAY,
  },
  creatorLabelDark: {
    color: Colors.dark.textSecondary,
  },
  creatorName: {
    fontSize: 16,
    fontFamily: "outfit-bold",
  },
  creatorNameDark: {
    color: Colors.dark.text,
  },
  lottieView: {
    width: 65,
    height: 65,
    margin: -20,
  },
  lottieViewSaved: {
    width: 42,
    height: 42,
    margin: -20,
    marginTop: -8,
  },
});
