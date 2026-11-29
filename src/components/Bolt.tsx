// src/components/Bolt.tsx
//
// "The Bolt" — design.md §11. Press and HOLD to unlock.
// The bolt travels along the track while you hold; let go early and it springs
// back. When the hold completes, `onComplete` fires. This component does NOT
// claim the vault is unlocked — the parent decides what happens next (it must
// wait for hardware confirmation before showing success).

import { useRef, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, Text } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Radius, Spacing, Type } from "../theme";

const HOLD_MS = 700;
const TRACK_HEIGHT = 64;
const PAD = Spacing.xs;
const KNOB = TRACK_HEIGHT - PAD * 2;

// One shared spring for UI (design.md §8): slight overshoot, then settle.
const SPRING = { damping: 18, stiffness: 180, mass: 1 };

type Props = {
    label?: string;
    disabled?: boolean;
    onComplete: () => void;
};

export function Bolt({ label = "Hold to unlock", disabled = false, onComplete }: Props) {
    const [trackWidth, setTrackWidth] = useState(0);
    const progress = useSharedValue(0);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const travel = Math.max(trackWidth - KNOB - PAD * 2, 0);

    const knobStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: progress.value * travel }],
    }));
    const fillStyle = useAnimatedStyle(() => ({
        width: PAD * 2 + KNOB + progress.value * travel,
        opacity: 0.12 + progress.value * 0.88 * 0.25,
    }));

    const clearTimer = () => {
        if (timer.current) {
            clearTimeout(timer.current);
            timer.current = null;
        }
    };

    const handlePressIn = () => {
        if (disabled) return;
        progress.value = withTiming(1, { duration: HOLD_MS, easing: Easing.out(Easing.quad) });
        clearTimer();
        timer.current = setTimeout(() => {
            timer.current = null;
            onComplete();
        }, HOLD_MS);
    };

    const handlePressOut = () => {
        // Early release cancels the pending unlock; either way the bolt settles back.
        clearTimer();
        progress.value = withSpring(0, SPRING);
    };

    return (
        <Pressable
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={disabled}
            onLayout={(e: LayoutChangeEvent) => setTrackWidth(e.nativeEvent.layout.width)}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityHint="Press and hold to unlock this vault"
            accessibilityState={{ disabled }}
            accessibilityActions={[{ name: "activate" }]}
            onAccessibilityAction={() => !disabled && onComplete()}
            style={[styles.track, disabled && styles.trackDisabled]}
        >
            <Animated.View style={[styles.fill, fillStyle]} />
            <Text style={styles.label}>{label}</Text>
            <Animated.View style={[styles.knob, knobStyle]}>
                <Ionicons name="lock-closed" size={20} color={Colors.onAccent} />
            </Animated.View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    track: {
        height: TRACK_HEIGHT,
        borderRadius: Radius.full,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.line,
        justifyContent: "center",
        overflow: "hidden",
    },
    trackDisabled: { opacity: 0.5 },
    fill: {
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        backgroundColor: Colors.accent,
        borderRadius: Radius.full,
    },
    label: {
        ...Type.heading,
        color: Colors.ink,
        textAlign: "center",
        paddingLeft: KNOB,
    },
    knob: {
        position: "absolute",
        left: PAD,
        top: PAD,
        width: KNOB,
        height: KNOB,
        borderRadius: Radius.full,
        backgroundColor: Colors.accent,
        alignItems: "center",
        justifyContent: "center",
    },
});
