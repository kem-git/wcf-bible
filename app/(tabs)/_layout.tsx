import { HapticTab } from "@/components/haptic-tab";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext"; // Path to your context

export default function TabLayout() {
  const { isDark } = useTheme(); // The fix: source of truth from your context
  const insets = useSafeAreaInsets();

  const tintColor = isDark ? "#FFFFFF" : "#000000";
  const inactiveColor = isDark
    ? "rgba(255, 255, 255, 0.4)"
    : "rgba(0, 0, 0, 0.3)";

  const screenBg = isDark ? "#141414" : "#F5F5F5";
  const tabBg = isDark ? "#141414" : "#FFFFFF";

  return (
    <View style={{ flex: 1, backgroundColor: screenBg }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarActiveTintColor: tintColor,
          tabBarInactiveTintColor: inactiveColor,
          tabBarStyle: {
            backgroundColor: tabBg,
            borderTopWidth: isDark ? 0.5 : 1,
            borderTopColor: isDark ? "#2A2A2A" : "#E0E0E0",
            elevation: 8,
            height: 52 + insets.bottom,
            paddingBottom: Math.max(insets.bottom, 8),
          },
          tabBarLabelStyle: {
            fontSize: 8.5,
            fontWeight: "500",
            textTransform: "none",
            marginTop: -4,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "home-sharp" : "home-outline"}
                size={20}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="bible"
          options={{
            title: "Bible",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "book-sharp" : "book-outline"}
                size={20}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="bookmarks"
          options={{
            title: "Saved",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? "bookmark-sharp" : "bookmark-outline"}
                size={20}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="events"
          options={{
            title: "Events",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={
                  focused ? "calendar-clear-sharp" : "calendar-clear-outline"
                }
                size={20}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="more"
          options={{
            title: "More",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={
                  focused
                    ? "ellipsis-horizontal-sharp"
                    : "ellipsis-horizontal-outline"
                }
                size={20}
                color={color}
              />
            ),
          }}
        />
      </Tabs>
    </View>
  );
}
