import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Share,
} from "react-native";
import Text from "../FontComponents/Text";
import { useEffect, useState } from "react";
import { Colors } from "../../constants/Colors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useAuth, useUser } from "@clerk/clerk-expo";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../configs/FirebaseConfig";
import { useLanguage, useTheme } from "../../utils/SettingsProvider";

export default function MenuList() {
  useEffect(() => {
    GetAdminEmailsList();
  }, []);

  const { signOut } = useAuth();
  const { isRtl, strings } = useLanguage();
  const menuListAdmin = [
    {
      id: 1,
      name: strings.profile.addTutorial,
      nameLogo: "library-add",
      color: "#38b000",
      path: "/tutorial/AddTutorial",
    },
    {
      id: 2,
      name: strings.profile.savedTutorials,
      nameLogo: "bookmark",
      color: "#efbf04",
      path: "/tutorial/AllTutorials?param=saved",
    },
    {
      id: 3,
      name: strings.profile.shareApp,
      nameLogo: "share",
      color: "#0496ff",
      path: "share",
    },
    {
      id: 4,
      name: strings.profile.likedTutorials,
      nameLogo: "favorite",
      color: "#d90429",
      path: "/tutorial/AllTutorials?param=like",
    },
  ];
  const menuListUser = [
    {
      id: 1,
      name: strings.profile.likedTutorials,
      nameLogo: "favorite",
      color: "#d90429",
      path: "/tutorial/AllTutorials?param=like",
    },
    {
      id: 2,
      name: strings.profile.shareApp,
      nameLogo: "share",
      color: "#0496ff",
      path: "share",
    },
  ];
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const { user } = useUser();
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";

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
      if (admins.length === 0) {
        setIsAdmin(false);
      } else setIsAdmin(true);
    } catch (error) {
      console.error("admin fetch problem");
    }
  };

  const onMenuClick = (item) => {
    if (item.path === "share") {
      Share.share({ message: "Download the GripFlow app now from here: " });
      return;
    }
    router.push(item.path);
  };

  return (
    <View>
      {isAdmin ? (
        <View style={styles.containerAdmin}>
          <FlatList
            data={menuListAdmin}
            numColumns={2}
            key={1}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.menuItemAdmin,
                  isDarkMode && styles.menuItemDark,
                  isRtl && styles.menuItemAdminHebrew,
                ]}
                onPress={() => onMenuClick(item)}
              >
                <MaterialIcons
                  name={item.nameLogo}
                  size={48}
                  color={item.color}
                />
                <Text
                  weight={500}
                  style={[
                    styles.menuText,
                    isDarkMode && styles.menuTextDark,
                    isRtl && styles.menuTextHebrew,
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() => signOut()}
          >
            <Text
              weight={700}
              style={[styles.logoutText, isRtl && styles.logoutTextHebrew]}
            >
              {strings.profile.logout}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.containerUser}>
          <FlatList
            data={menuListUser}
            numColumns={1}
            key={2}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.menuItemUser, isDarkMode && styles.menuItemDark]}
                onPress={() => onMenuClick(item)}
              >
                <View style={styles.menuContentContainerUser}>
                  <MaterialIcons
                    name={item.nameLogo}
                    size={48}
                    color={item.color}
                  />
                  <Text
                    weight={500}
                    style={[
                      styles.menuTextUser,
                      isDarkMode && styles.menuTextDark,
                      isRtl && styles.menuTextHebrew,
                    ]}
                  >
                    {item.name}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() => signOut()}
          >
            <Text
              weight={700}
              style={[styles.logoutText, isRtl && styles.logoutTextHebrew]}
            >
              {strings.profile.logout}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  containerAdmin: {
    marginTop: 20,
    justifyContent: "space-between",
  },
  containerUser: {
    marginTop: 20,
    maxWidth: 500,
    alignSelf: "center",
    width: "65%",
  },
  menuItemAdmin: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
    padding: 10,
    margin: 8,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  menuItemAdminHebrew: {
    flexDirection: "row-reverse",
    gap: 7,
  },
  menuItemDark: {
    backgroundColor: Colors.dark.surface,
    borderColor: Colors.dark.border,
  },
  menuItemUser: {
    backgroundColor: Colors.light.surface,
    padding: 10,
    margin: 8,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  menuContentContainerUser: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    gap: 10,
  },
  menuText: {
    fontSize: 15,
    marginLeft: 8,
    flex: 1,
  },
  menuTextUser: {
    fontSize: 15,
  },
  menuTextDark: {
    color: Colors.dark.text,
  },
  menuTextHebrew: {
    fontSize: 14,
    textAlign: "right",
  },
  logoutButton: {
    backgroundColor: "#d90429",
    padding: 12,
    borderRadius: 10,
    marginTop: 20,
    marginBottom: 10,
    marginHorizontal: 8,
  },
  logoutText: {
    color: "#fff",
    fontSize: 18,
    textAlign: "center",
  },
  logoutTextHebrew: {
    fontSize: 16,
    letterSpacing: 1.5,
  },
});
