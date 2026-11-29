// src/app/(app)/_layout.tsx
import { Colors, Radius } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

export default function AppLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,
                tabBarActiveTintColor: Colors.accent,
                tabBarInactiveTintColor: Colors.ink3,
                tabBarStyle: {
                    backgroundColor: Colors.surface,
                    borderTopWidth: 0,
                    borderTopLeftRadius: Radius.card,
                    borderTopRightRadius: Radius.card,
                },
            }}
        >
            <Tabs.Screen
                name="HomeScreen"
                options={{
                    title: "Home",
                    tabBarAccessibilityLabel: "Home",
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? "home" : "home-outline"}
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="Vaults"
                options={{
                    title: "Vaults",
                    tabBarAccessibilityLabel: "Vaults",
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? "cube" : "cube-outline"}
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="Profile"
                options={{
                    title: "Profile",
                    tabBarAccessibilityLabel: "Profile",
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? "person" : "person-outline"}
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />
            {/* The 4th empty tab is gone! */}
        </Tabs>
    );
}
