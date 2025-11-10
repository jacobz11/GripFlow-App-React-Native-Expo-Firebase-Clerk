import React from "react";
import { TextInput as RNTextInput } from "react-native";
import { useLanguage } from "../../utils/SettingsProvider";

export default function TextInput({ style, ...props }) {
  const { fontFamily } = useLanguage();

  return (
    <RNTextInput
      style={[
        { fontFamily: fontFamily.regular }, // Auto font for language
        style, // Your custom styles
      ]}
      {...props}
    />
  );
}
