import { View, Image, StyleSheet } from "react-native";
import Text from "../FontComponents/Text";
import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-expo";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../configs/FirebaseConfig";
import { useLanguage, useTheme } from "../../utils/SettingsProvider";
import { Colors } from "../../constants/Colors";

export default function UserIntro() {
  const { user } = useUser();
  const [isAdmin, setIsAdmin] = useState(false);
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";
  const { isRtl, strings } = useLanguage();

  useEffect(() => {
    GetAdminEmailsList();
  }, []);

  const GetAdminEmailsList = async () => {
    const q = query(
      collection(db, "Admins"),
      where("email", "==", user?.primaryEmailAddress.emailAddress)
    );
    const querySnapShot = await getDocs(q);
    const admins = querySnapShot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    if (admins.length === 0) {
      setIsAdmin(false);
    } else setIsAdmin(true);
  };
  return (
    <View style={[styles.container, isDarkMode && styles.containerDark]}>
      <Image source={{ uri: user?.imageUrl }} style={styles.imgProf} />
      {isAdmin ? (
        <View>
          <View
            style={[
              styles.usrNmeWithAdmin,
              isRtl && styles.usrNmeWithAdminHebrew,
            ]}
          >
            <Text style={[styles.usrNme, isDarkMode && styles.txtDark]}>
              {[
                (isRtl && " " + user?.fullName) ||
                  (!isRtl && user?.fullName + " "),
              ]}
            </Text>
            <Text style={[styles.usrNmeAdmn, isDarkMode && styles.txtDark]}>
              {"(" + strings.profile.admin + ")"}
            </Text>
          </View>
          <Text style={[styles.usrEmail, isDarkMode && styles.txtDark]}>
            {user?.primaryEmailAddress?.emailAddress}
          </Text>
        </View>
      ) : (
        <View style={styles.contNoAdmin}>
          <Text style={[styles.usrNme, isDarkMode && styles.txtDark]}>
            {user?.fullName}
          </Text>
          <Text style={[styles.usrEmail, isDarkMode && styles.txtDark]}>
            {user?.primaryEmailAddress?.emailAddress}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  imgProf: {
    width: 100,
    height: 100,
    borderRadius: 99,
  },
  container: {
    width: "60%",
    display: "flex",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 30,
    backgroundColor: Colors.light.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.light.border,
    paddingBlock: 10,
  },
  containerDark: {
    borderColor: Colors.dark.border,
    backgroundColor: Colors.dark.surface,
  },
  usrNme: {
    fontSize: 20,
    fontFamily: "outfit-bold",
  },
  txtDark: {
    color: "#fff",
  },
  usrEmail: {
    fontSize: 16,
    fontFamily: "outfit",
  },
  usrNmeAdmn: {
    fontSize: 18,
  },
  usrNmeWithAdmin: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
  },
  usrNmeWithAdminHebrew: {
    flexDirection: "row-reverse",
  },
  contNoAdmin: {
    alignItems: "center",
  },
});
