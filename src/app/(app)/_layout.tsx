// src/app/(app)/_layout.tsx
// Bottom tabs for the signed-in app. Tab bar height and safe-area padding are
// left to the navigator so gesture-nav and notched devices are handled.
import { Colors, Type } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { ColorValue } from "react-native";

type IconName = keyof typeof Ionicons.glyphMap;

function tabIcon(filled: IconName, outline: IconName) {
    const TabIcon = ({
        color,
        size,
        focused,
    }: {
        color: ColorValue;
        size: number;
        focused: boolean;
    }) => (
        <Ionicons
            name={focused ? filled : outline}
            size={size}
            color={color as string}
        />
    );
    return TabIcon;
}

export default function AppLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: Colors.accent,
                tabBarInactiveTintColor: Colors.ink3,
                tabBarStyle: {
                    backgroundColor: Colors.surface,
                    borderTopColor: Colors.line,
                },
                tabBarLabelStyle: {
                    ...Type.label,
                    fontWeight: "600",
                    color: undefined,
                },
            }}
        >
            <Tabs.Screen
                name="HomeScreen"
                options={{
                    title: "Home",
                    tabBarIcon: tabIcon("home", "home-outline"),
                }}
            />
            <Tabs.Screen
                name="Profile"
                options={{
                    title: "Profile",
                    tabBarIcon: tabIcon("person", "person-outline"),
                }}
            />
            <Tabs.Screen
                name="Vaults"
                options={{
                    title: "Vaults",
                    tabBarIcon: tabIcon("cube", "cube-outline"),
                }}
            />
        </Tabs>
    );
}
