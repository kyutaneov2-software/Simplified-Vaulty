// src/components/Skeleton.tsx
// Loading placeholder shaped like real content, with a slow pulse.
import { ReactNode, useEffect } from "react";
import { DimensionValue, StyleSheet, View } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from "react-native-reanimated";
import { Colors, Radius } from "@/theme";

export function Pulse({ children, label }: { children: ReactNode; label: string }) {
    const opacity = useSharedValue(0.5);

    useEffect(() => {
        opacity.value = withRepeat(
            withSequence(
                withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.quad) }),
                withTiming(0.5, { duration: 1200, easing: Easing.inOut(Easing.quad) }),
            ),
            -1,
        );
    }, [opacity]);

    const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
    return (
        <Animated.View style={style} accessibilityLabel={label} accessibilityRole="progressbar">
            {children}
        </Animated.View>
    );
}

type BlockProps = { width: DimensionValue; height: number; marginTop?: number; radius?: number };

export function SkeletonBlock({ width, height, marginTop = 0, radius = Radius.control }: BlockProps) {
    return <View style={[styles.block, { width, height, marginTop, borderRadius: radius }]} />;
}

const styles = StyleSheet.create({
    block: { backgroundColor: Colors.line },
});
