import { Text as RNText } from "react-native";
import { useLanguage } from "../../utils/SettingsProvider";

export default function Text({ style, weight, children, ...props }) {
  const { fontFamily } = useLanguage();

  // Determine which font to use based on weight prop
  let selectedFont = fontFamily.regular;

  if (weight === 500) {
    selectedFont = fontFamily.medium;
  } else if (weight === 700) {
    selectedFont = fontFamily.bold;
  }

  return (
    <RNText style={[{ fontFamily: selectedFont }, style]} {...props}>
      {children}
    </RNText>
  );
}
