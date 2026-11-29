// src/components/CodeField.tsx
// Six-digit authenticator code entry. Digits only; paste-friendly.
import { StyleSheet, TextInput } from "react-native";
import { Colors, Radius, Spacing, Type } from "@/theme";
import { OTP_LENGTH, sanitizeOtp } from "@/lib/validation";

type Props = {
    value: string;
    onChange: (code: string) => void;
    editable?: boolean;
    autoFocus?: boolean;
};

export function CodeField({ value, onChange, editable = true, autoFocus = false }: Props) {
    return (
        <TextInput
            value={value}
            onChangeText={(text) => onChange(sanitizeOtp(text))}
            editable={editable}
            autoFocus={autoFocus}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            placeholder="000000"
            placeholderTextColor={Colors.iconMuted}
            selectionColor={Colors.accent}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            accessibilityLabel="Six-digit code"
            style={[styles.input, !editable && styles.disabled]}
        />
    );
}

const styles = StyleSheet.create({
    input: {
        ...Type.code,
        textAlign: "center",
        backgroundColor: Colors.surfaceRaised,
        borderRadius: Radius.control,
        borderWidth: 1,
        borderColor: Colors.line,
        paddingVertical: Spacing.md,
        marginBottom: Spacing.lg,
    },
    disabled: { opacity: 0.5 },
});
