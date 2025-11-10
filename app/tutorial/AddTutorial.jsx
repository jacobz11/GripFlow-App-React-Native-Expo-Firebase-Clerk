import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
  Dimensions,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Text from "../../components/FontComponents/Text";
import TextInput from "../../components/FontComponents/TextInput";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Colors } from "../../constants/Colors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as ImagePicker from "expo-image-picker";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import RadioGroup from "react-native-radio-buttons-group";
import { collection, doc, getDocs, query, setDoc } from "firebase/firestore";
import { db, storage } from "../../configs/FirebaseConfig";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { useUser } from "@clerk/clerk-expo";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";
import { useLanguage, useTheme } from "../../utils/SettingsProvider";

const { width, height } = Dimensions.get("window");

export default function AddTutorial() {
  const [video, setVideo] = useState(null);
  const [videoName, setVideoName] = useState(null);
  const [image, setImage] = useState(null);
  const [categoryList, setCategoryList] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const router = useRouter();
  const { theme } = useTheme();
  const { isRtl, strings } = useLanguage();
  const isDarkMode = theme === "dark";

  useEffect(() => {
    GetCategoryList();
  }, []);

  const onVideoPick = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["videos"],
      allowsEditing: true,
      aspect: null,
      quality: 1,
    });
    if (!result.canceled) {
      setVideo(result?.assets[0].uri);
      setVideoName(result?.assets[0].fileName);
    }
  };

  const onImagePick = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result?.assets[0].uri);
    }
  };

  const GetCategoryList = async () => {
    setCategoryList([]);
    try {
      setLoading(true);
      const q = query(collection(db, "Category"));
      const snapShot = await getDocs(q);
      snapShot.forEach((doc) => {
        const data = doc.data();
        setCategoryList((prev) => [
          ...prev,
          {
            id: data.name,
            label: isRtl ? data.hebrewName : data.name,
            value: data.name,
            labelStyle: [
              styles.radioLabel,
              isRtl && styles.radioLabelHebrew,
              isDarkMode && styles.radioLabelDark,
            ],
            containerStyle: isRtl
              ? styles.radioContainerHebrew
              : styles.radioContainer,
            color: isDarkMode ? Colors.dark.text : Colors.light.text,
            borderColor: isDarkMode ? Colors.dark.text : Colors.light.text,
          },
        ]);
      });
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error(strings.alert.fetchErr, error);
      Alert.alert(strings.alert.error, strings.alert.uploadErr);
    }
  };

  const uploadMedia = async () => {
    if (!video || !image || !name || !about || !category) {
      Alert.alert(strings.alert.error, strings.alert.fill, [
        { text: strings.alert.ok },
      ]);
      return null;
    }

    try {
      setLoading(true);
      setUploadProgress(0);

      // Upload video using blob method (more reliable)
      const fileNameVideo = Date.now().toString() + ".mp4";
      const videoRef = ref(storage, "videos/" + fileNameVideo);

      // Convert video to blob
      const videoResponse = await fetch(video);
      const videoBlob = await videoResponse.blob();
      await uploadBytes(videoRef, videoBlob);
      const videoUrl = await getDownloadURL(videoRef);

      // Upload image
      const fileNameImage = Date.now().toString() + ".jpeg";
      const imageRef = ref(storage, "images/" + fileNameImage);
      const imageResponse = await fetch(image);
      const imageBlob = await imageResponse.blob();
      await uploadBytes(imageRef, imageBlob);
      const imageUrl = await getDownloadURL(imageRef);

      return { imageUrl, videoUrl };
    } catch (error) {
      console.error("Error in uploadMedia:", error);
      Alert.alert(strings.alert.error, strings.alert.uploadErr, [
        { text: strings.alert.ok },
      ]);
      throw error;
    }
  };

  const saveTutorialDetail = async (imageUrl, videoUrl) => {
    try {
      const tutorialData = {
        name: name,
        about: about,
        category: category,
        videoUrl: videoUrl,
        imageUrl: imageUrl,
        username: user?.fullName,
        userEmail: user?.primaryEmailAddress?.emailAddress,
        userImage: user?.imageUrl,
        createdAt: new Date(),
      };

      await setDoc(
        doc(db, "CalisTutorials", Date.now().toString()),
        tutorialData
      );

      return true;
    } catch (error) {
      console.error("Error in saveTutorialDetail:", error);
      throw error;
    }
  };

  const AddNewTutorial = async () => {
    try {
      const urls = await uploadMedia();
      if (!urls) return;

      const { imageUrl, videoUrl } = urls;
      await saveTutorialDetail(imageUrl, videoUrl);

      Toast.show({
        type: "success",
        text1: strings.toast.add,
      });

      setTimeout(() => {
        setLoading(false);
        router.push("/(tabs)/profile");
      }, 500);
    } catch (error) {
      setLoading(false);
      console.error("Error in AddNewTutorial:", error);
      Alert.alert(strings.alert.error, strings.alert.uploadErr);
    }
  };

  return (
    <ImageBackground
      source={isDarkMode ? Colors.dark.background : Colors.light.background}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
        keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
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
              style={[styles.mainTitle, isDarkMode && styles.mainTitleDark]}
            >
              {strings.addNewTutorial.add}
            </Text>
          </View>

          <Text
            style={[
              styles.subTitle,
              isDarkMode && styles.subTitleDark,
              isRtl && styles.subTitleHebrew,
            ]}
          >
            {strings.addNewTutorial.fill}
          </Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            <TouchableOpacity
              onPress={onImagePick}
              style={[
                styles.contBtnImage,
                isDarkMode && styles.contBtnImageDark,
              ]}
            >
              {!image ? (
                <View style={{ alignItems: "center" }}>
                  <MaterialCommunityIcons
                    name="image-plus"
                    size={60}
                    color={Colors.PRIMARY}
                  />
                  <Text
                    weight={500}
                    style={[styles.btnTxt, isDarkMode && styles.btnTxtDark]}
                  >
                    {strings.addNewTutorial.cover}
                  </Text>
                  <Text
                    style={[
                      styles.secondBtn,
                      isDarkMode && styles.secondBtnDark,
                    ]}
                  >
                    {strings.addNewTutorial.tip}
                  </Text>
                </View>
              ) : (
                <Image style={styles.BtnImage} source={{ uri: image }} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.contBtnVideo,
                isRtl && styles.contBtnVideoHebrew,
                isDarkMode && styles.contBtnVideoDark,
              ]}
              onPress={onVideoPick}
            >
              {!video ? (
                <View
                  style={[styles.contBtnTxt, isRtl && styles.contBtnTxtHebrew]}
                >
                  <MaterialIcons
                    name="video-call"
                    size={50}
                    color={Colors.PRIMARY}
                  />
                  <Text
                    weight={500}
                    style={[styles.btnTxt, isDarkMode && styles.btnTxtDark]}
                  >
                    {strings.addNewTutorial.upload}
                  </Text>
                </View>
              ) : (
                <View
                  style={[styles.contBtnTxt, isRtl && styles.contBtnTxtHebrew]}
                >
                  <MaterialCommunityIcons
                    name="video-check"
                    size={50}
                    color="green"
                  />
                  <Text
                    weight={500}
                    style={[styles.btnTxt, isDarkMode && styles.btnTxtDark]}
                  >
                    {videoName}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <View>
              <TextInput
                placeholder={strings.addNewTutorial.name}
                placeholderTextColor={
                  isDarkMode ? Colors.dark.text : Colors.light.text
                }
                style={[
                  styles.inputs,
                  isDarkMode && styles.inputsDark,
                  isRtl && styles.inputsHebrew,
                ]}
                onChangeText={setName}
              />
              <TextInput
                placeholder={strings.addNewTutorial.about}
                placeholderTextColor={
                  isDarkMode ? Colors.dark.text : Colors.light.text
                }
                style={[
                  styles.inputs,
                  styles.aboutInput,
                  isDarkMode && styles.inputsDark,
                  isRtl && styles.inputsHebrew,
                ]}
                numberOfLines={5}
                multiline={true}
                onChangeText={setAbout}
              />
              <View
                style={[styles.contSelect, isDarkMode && styles.contSelectDark]}
              >
                <Text
                  weight={500}
                  style={[
                    styles.categoryLabel,
                    isRtl && styles.categoryLabelHebrew,
                  ]}
                >
                  {strings.addNewTutorial.select}
                </Text>
                <RadioGroup
                  radioButtons={categoryList}
                  onPress={setCategory}
                  selectedId={category}
                  layout="column"
                  containerStyle={[
                    styles.radioGroup,
                    isRtl && styles.radioGroupHebrew,
                  ]}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.btn, loading && styles.btnLoading]}
              onPress={AddNewTutorial}
              disabled={loading}
            >
              <Text weight={700} style={styles.txtBtn}>
                {strings.addNewTutorial.add}
              </Text>
            </TouchableOpacity>
          </ScrollView>

          {loading && (
            <View style={styles.overlay}>
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color="#fff" />
                <Text weight={500} style={styles.loadingText}>
                  {strings.addNewTutorial.uploading}
                </Text>
              </View>
            </View>
          )}
        </View>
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
  container: {
    flex: 1,
    paddingBottom: 20,
    paddingHorizontal: 20,
    paddingTop: 35,
  },
  containerDark: {
    backgroundColor: Colors.dark.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  backBtn: {
    position: "absolute",
    left: -10,
  },
  mainTitle: {
    fontSize: 25,
    textAlign: "center",
  },
  mainTitleDark: {
    color: Colors.dark.text,
  },
  overlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingBox: {
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    minWidth: width * 0.4,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  loadingText: {
    color: "#fff",
    fontSize: 16,
    marginTop: 12,
  },
  titleHebrew: {
    textAlign: "right",
  },
  subTitle: {
    marginTop: 5,
    fontSize: 15,
    color: Colors.PRIMARY,
  },
  subTitleDark: {
    color: Colors.PRIMARY,
  },
  subTitleHebrew: {
    textAlign: "right",
  },
  contBtnVideo: {
    marginTop: 10,
    backgroundColor: "#fff",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  contBtnVideoDark: {
    backgroundColor: Colors.dark.surface,
    borderColor: Colors.dark.border,
  },
  contBtnVideoHebrew: {
    flexDirection: "row-reverse",
  },
  contBtnImage: {
    backgroundColor: "#fff",
    width: "100%",
    height: 150,
    borderColor: Colors.light.border,
    borderWidth: 1,
    borderRadius: 5,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  contBtnImageDark: {
    backgroundColor: Colors.dark.surface,
    borderColor: Colors.dark.border,
  },
  btnTxt: {
    fontSize: 15,
    marginLeft: 10,
  },
  btnTxtDark: {
    color: Colors.dark.text,
  },
  secondBtn: {
    fontSize: 10,
    color: Colors.GRAY,
    marginTop: 5,
  },
  secondBtnDark: {
    color: Colors.dark.text,
  },
  contBtnTxt: {
    flexDirection: "row",
    alignItems: "center",
    padding: 5,
  },
  contBtnTxtHebrew: {
    flexDirection: "row-reverse",
    justifyContent: "flex-end",
  },
  inputs: {
    padding: 10,
    borderWidth: 1,
    borderRadius: 5,
    fontSize: 17,
    backgroundColor: "#fff",
    marginTop: 10,
    borderColor: Colors.light.border,
    fontFamily: "outfit",
  },
  inputsHebrew: {
    fontFamily: "heebo-regular",
  },
  inputsDark: {
    backgroundColor: Colors.dark.surface,
    borderColor: Colors.dark.border,
    color: Colors.dark.text,
  },
  aboutInput: {
    textAlignVertical: "top",
    height: 110,
  },
  contSelect: {
    borderWidth: 1,
    borderRadius: 5,
    backgroundColor: "#fff",
    marginTop: 10,
    borderColor: Colors.light.border,
    padding: 10,
  },
  contSelectDark: {
    backgroundColor: Colors.dark.surface,
    borderColor: Colors.dark.border,
  },
  categoryLabel: {
    fontSize: 16,
    marginBottom: 10,
    color: Colors.PRIMARY,
  },
  categoryLabelHebrew: {
    textAlign: "right",
  },
  radioGroup: {
    alignItems: "flex-start",
  },
  radioGroupHebrew: {
    alignItems: "flex-end",
  },
  radioContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  radioContainerHebrew: {
    flexDirection: "row-reverse",
    alignItems: "center",
  },
  radioLabel: {
    marginLeft: 8,
    fontFamily: "outfit",
  },
  radioLabelDark: {
    color: Colors.dark.text,
  },
  radioLabelHebrew: {
    marginRight: 8,
    marginLeft: 0,
    fontFamily: "heebo-regular",
  },
  btn: {
    borderRadius: 5,
    marginTop: 30,
    backgroundColor: Colors.PRIMARY,
    marginBottom: 30,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  btnLoading: {
    opacity: 0.7,
  },
  txtBtn: {
    textAlign: "center",
    color: "#fff",
    fontSize: 19,
  },
  BtnImage: {
    width: "100%",
    height: "100%",
    borderRadius: 4,
    resizeMode: "cover",
  },
});
