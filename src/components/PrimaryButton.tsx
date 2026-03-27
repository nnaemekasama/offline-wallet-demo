import { ActivityIndicator, Pressable, Text } from "react-native";

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "secondary" | "danger";
};

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
  variant = "primary",
}: Props) {
  const base =
    "rounded-xl px-4 py-3.5 items-center justify-center min-h-[48px] active:opacity-80";
  const variants = {
    primary: "bg-slate-900",
    secondary: "bg-slate-200",
    danger: "bg-red-600",
  } as const;
  const textColors = {
    primary: "text-white font-semibold text-base",
    secondary: "text-slate-900 font-semibold text-base",
    danger: "text-white font-semibold text-base",
  } as const;

  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      onPress={onPress}
      className={`${base} w-full ${variants[variant]} ${isDisabled ? "opacity-50" : ""}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === "secondary" ? "#0f172a" : "#ffffff"} />
      ) : (
        <Text className={textColors[variant]}>{label}</Text>
      )}
    </Pressable>
  );
}
