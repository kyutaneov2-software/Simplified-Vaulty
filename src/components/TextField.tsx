// src/components/TextField.tsx
import { useState } from "react";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { Colors, Radius, Spacing, Type } from "@/theme";

type Props = TextInputProps & {
    label: string;
    error?: string | null;
};

export function TextField({ label, error, style, onFocus, onBlur, ...inputProps }: Props) {
    const [focused, setFocused] = useState(false);

    return (
        <View style={styles.wrap}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
                {...inputProps}
                accessibilityLabel={label}
                placeholderTextColor={Colors.ink3}
                selectionColor={Colors.accent}
                onFocus={(e) => {
                    setFocused(true);
                    onFocus?.(e);
                }}
                onBlur={(e) => {
                    setFocused(false);
                    onBlur?.(e);
                }}
                style={[
                    styles.input,
                    focused && styles.inputFocused,
                    !!error && styles.inputError,
                    style,
                ]}
            />
            {!!error && (
                <Text style={styles.error} accessibilityLiveRegion="polite">
                    {error}
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { marginBottom: Spacing.md },
    label: { ...Type.label, marginBottom: Spacing.xs },
    input: {
        ...Type.body,
        fontSize: 18,
        color: Colors.ink,
        backgroundColor: Colors.surfaceRaised,
        minHeight: 56,
        paddingHorizontal: Spacing.md,
        borderRadius: Radius.control,
        borderWidth: 1,
        borderColor: Colors.line,
    },
    inputFocused: { borderColor: Colors.accent },
    inputError: { borderColor: Colors.dangerText },
    error: { ...Type.label, color: Colors.dangerText, marginTop: Spacing.xs },
});
