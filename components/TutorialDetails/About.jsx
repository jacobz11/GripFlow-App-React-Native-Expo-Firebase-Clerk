import { View, StyleSheet, TouchableOpacity } from "react-native";
import Text from "../FontComponents/Text";
import { useState } from "react";
import { Colors } from "../../constants/Colors";
import { useLanguage, useTheme } from "../../utils/SettingsProvider";

export default function About({ tutorialDetail }) {
  const [expanded, setExpanded] = useState(false);
  const [shouldShowButton, setShouldShowButton] = useState(false);
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";
  const { isRtl, strings } = useLanguage();

  const toggleExpanded = () => {
    setExpanded((prev) => !prev);
  };

  const onTextLayout = (e) => {
    // Only check on first render when we're not limiting lines
    if (!shouldShowButton && e.nativeEvent.lines.length > 4) {
      setShouldShowButton(true);
    }
  };

  return (
    <View style={[styles.container, isDarkMode && styles.containerDark]}>
      <Text
        weight={700}
        style={[
          styles.txtTitle,
          isDarkMode && styles.txtDark,
          isRtl && styles.txtTitleHebrew,
        ]}
      >
        {isRtl ? "תיאור" : "About"}
      </Text>
      <Text
        style={[styles.txtAbout, isDarkMode && styles.txtDark]}
        numberOfLines={expanded ? undefined : shouldShowButton ? 4 : undefined}
        ellipsizeMode="tail"
        onTextLayout={onTextLayout}
      >
        {tutorialDetail?.about}
      </Text>
      {shouldShowButton && (
        <TouchableOpacity onPress={toggleExpanded} style={styles.btn}>
          <Text weight={700} style={styles.btnText}>
            {expanded ? strings.about.seeLess : strings.about.seeMore}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 20,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  containerDark: {
    backgroundColor: Colors.dark.surface,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  txtTitle: {
    fontSize: 20,
    marginBottom: 10,
  },
  txtTitleHebrew: {
    fontSize: 18,
    textAlign: "right",
  },
  txtAbout: {
    fontSize: 16,
    lineHeight: 22,
  },
  txtDark: {
    color: Colors.dark.text,
  },
  btn: {
    marginTop: 10,
  },
  btnText: {
    color: Colors.PRIMARY,
    fontSize: 16,
  },
});
