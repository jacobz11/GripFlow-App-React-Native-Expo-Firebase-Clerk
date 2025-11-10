import { useEffect } from "react";
import { useRouter } from "expo-router";

export default function OAuthCallback() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to home after OAuth completes
    router.replace("/(tabs)/home");
  }, []);

  return null;
}
