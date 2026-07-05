import { useEffect, useRef } from "react";
import { Animated, Text, View } from "react-native";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function Toast({
  message,
  type = "success",
  visible,
  onHide,
  duration = 3000,
}) {
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: -20,
            duration: 250,
            useNativeDriver: true,
          }),
        ]).start(() => onHide && onHide());
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!visible) return null;

  const configs = {
    success: {
      bg: "#065F46",
      border: "#059669",
      Icon: CheckCircle2,
      iconColor: "#6EE7B7",
    },
    error: {
      bg: "#7F1D1D",
      border: "#DC2626",
      Icon: XCircle,
      iconColor: "#FCA5A5",
    },
    warning: {
      bg: "#78350F",
      border: "#D97706",
      Icon: AlertCircle,
      iconColor: "#FCD34D",
    },
  };
  const cfg = configs[type] || configs.success;

  return (
    <Animated.View
      style={{
        position: "absolute",
        top: insets.top + 12,
        left: 16,
        right: 16,
        zIndex: 9999,
        opacity,
        transform: [{ translateY }],
      }}
    >
      <View
        style={{
          backgroundColor: cfg.bg,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: cfg.border,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          padding: 14,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.25,
          shadowRadius: 12,
          elevation: 8,
        }}
      >
        <cfg.Icon size={18} color={cfg.iconColor} strokeWidth={2.5} />
        <Text
          style={{
            flex: 1,
            fontSize: 14,
            fontWeight: "600",
            color: "#FFFFFF",
            lineHeight: 20,
          }}
        >
          {message}
        </Text>
      </View>
    </Animated.View>
  );
}

export function useToast() {
  const toastState = useRef({ message: "", type: "success", visible: false });
  const setToast = useRef(null);

  const show = (message, type = "success") => {
    if (setToast.current) {
      setToast.current({ message, type, visible: true });
    }
  };

  return { show, toastState, setToast };
}
