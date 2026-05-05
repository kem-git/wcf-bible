import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  Alert,
  PixelRatio,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext"; // Import Global Context

/* ---------- SCALING ---------- */
const fontScale = PixelRatio.getFontScale();
const getFontSize = (size: number) => size / fontScale;

type BookmarkedVerse = {
  key: string;
  book: string;
  chapter: number;
  verseNum: number;
  text: string;
  savedAt: number;
};

export default function BookmarksScreen() {
  const router = useRouter();
  const { isDark } = useTheme(); // USING GLOBAL CONTEXT

  // ADAPTIVE PALETTE
  const Colors = {
    bg: isDark ? "#141414" : "#F5F5F5",
    surface: isDark ? "#1E1E1E" : "#FFFFFF",
    textPrimary: isDark ? "#F2F2F2" : "#141414",
    textSecondary: isDark ? "#888888" : "#666666",
    border: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)",
    searchBg: isDark ? "#1C1C1E" : "#E8E8E8",
  };

  const [items, setItems] = useState<BookmarkedVerse[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  const load = async () => {
    try {
      const raw = await AsyncStorage.getItem("wcf_bookmarks_data");
      const data: BookmarkedVerse[] = raw ? JSON.parse(raw) : [];
      setItems(data.sort((a, b) => b.savedAt - a.savedAt));
    } catch {
      setItems([]);
    }
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return items.filter(
      (item) =>
        item.book.toLowerCase().includes(q) ||
        item.chapter.toString().includes(q) ||
        item.text.toLowerCase().includes(q),
    );
  }, [searchQuery, items]);

  const handleDelete = (item: BookmarkedVerse) => {
    Alert.alert(
      "Remove Bookmark",
      `Remove ${item.book} ${item.chapter}:${item.verseNum}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            const updatedList = items.filter((v) => v.key !== item.key);
            setItems(updatedList);
            await AsyncStorage.setItem(
              "wcf_bookmarks_data",
              JSON.stringify(updatedList),
            );

            const rawMap = await AsyncStorage.getItem("wcf_bookmarks");
            const map = rawMap ? JSON.parse(rawMap) : {};
            delete map[item.key];
            await AsyncStorage.setItem("wcf_bookmarks", JSON.stringify(map));
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[st.container, { backgroundColor: Colors.bg }]}
    >
      {/* Header - Sizes matched to More.tsx */}
      <View style={st.header}>
        <View>
          <Text style={[st.title, { color: Colors.textPrimary }]}>
            Bookmarks
          </Text>
          <Text style={[st.subtitle, { color: Colors.textSecondary }]}>
            {items.length} verses saved
          </Text>
        </View>
        <View
          style={[
            st.badge,
            { backgroundColor: Colors.surface, borderColor: Colors.border },
          ]}
        >
          <Ionicons name="bookmark" size={18} color={Colors.textPrimary} />
        </View>
      </View>

      {/* Search */}
      <View style={st.searchContainer}>
        <View
          style={[
            st.searchInner,
            { backgroundColor: Colors.searchBg, borderColor: Colors.border },
          ]}
        >
          <Ionicons
            name="search"
            size={18}
            color={Colors.textSecondary}
            style={st.searchIcon}
          />
          <TextInput
            placeholder="Search saved verses..."
            placeholderTextColor={Colors.textSecondary}
            style={[st.searchInput, { color: Colors.textPrimary }]}
            value={searchQuery}
            onChangeText={setSearchQuery}
            selectionColor={Colors.textPrimary}
            autoCorrect={false}
          />
          {searchQuery !== "" && (
            <Pressable onPress={() => setSearchQuery("")} style={st.clearBtn}>
              <Ionicons
                name="close-circle"
                size={18}
                color={Colors.textSecondary}
              />
            </Pressable>
          )}
        </View>
      </View>

      {/* List */}
      {filteredItems.length === 0 ? (
        <View style={st.emptyContainer}>
          <Ionicons name="search-outline" size={42} color={Colors.border} />
          <Text style={[st.emptyTitle, { color: Colors.textSecondary }]}>
            {items.length === 0 ? "No bookmarks yet" : "No results found"}
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={st.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {filteredItems.map((item) => (
            <Pressable
              key={item.key}
              style={[
                st.card,
                { backgroundColor: Colors.surface, borderColor: Colors.border },
              ]}
              onPress={() =>
                router.push(
                  `/(tabs)/bible?book=${item.book}&chapter=${item.chapter}` as any,
                )
              }
            >
              <View style={st.cardHeader}>
                <Text style={[st.refText, { color: Colors.textPrimary }]}>
                  {item.book} {item.chapter}:{item.verseNum}
                </Text>
                <Pressable onPress={() => handleDelete(item)} hitSlop={15}>
                  <Ionicons
                    name="trash-outline"
                    size={16}
                    color={Colors.textSecondary}
                  />
                </Pressable>
              </View>

              <Text
                style={[st.verseText, { color: Colors.textPrimary }]}
                numberOfLines={3}
              >
                {item.text}
              </Text>

              <View style={[st.cardFooter, { borderTopColor: Colors.border }]}>
                <Text style={[st.dateText, { color: Colors.textSecondary }]}>
                  {new Date(item.savedAt).toLocaleDateString()}
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={14}
                  color={Colors.border}
                />
              </View>
            </Pressable>
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  title: { fontSize: getFontSize(28), fontWeight: "800", letterSpacing: -1 },
  subtitle: { fontSize: getFontSize(12), fontWeight: "500", marginTop: 2 },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  searchContainer: { paddingHorizontal: 20, paddingBottom: 15 },
  searchInner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: getFontSize(14), height: "100%" },
  clearBtn: { paddingLeft: 8 },
  scrollContent: { paddingHorizontal: 20 },
  card: { borderRadius: 12, padding: 15, marginBottom: 10, borderWidth: 1 },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  refText: { fontSize: getFontSize(14), fontWeight: "700" },
  verseText: { fontSize: getFontSize(15), lineHeight: 22, fontWeight: "400" },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  dateText: { fontSize: getFontSize(10) },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 100,
  },
  emptyTitle: { fontSize: getFontSize(13), marginTop: 10, fontWeight: "500" },
});
