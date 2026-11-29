// src/components/FormScreen.tsx
// Shared page shell for form screens: safe area, keyboard avoidance, scrolling.
import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Backdrop } from "@/components/Backdrop";
import { Colors, Spacing } from "@/theme";

type Props = {
    children: ReactNode;
    /** Adds the decorative light streaks (welcome and auth screens). */
    backdrop?: boolean;
};

export function FormScreen({ children, backdrop = false }: Props) {
    return (
        <SafeAreaView style={styles.safe}>
            {backdrop && <Backdrop />}
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {children}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: Colors.bg, overflow: "hidden" },
    flex: { flex: 1 },
    content: { flexGrow: 1, justifyContent: "center", padding: Spacing.lg },
});
