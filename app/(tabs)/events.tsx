import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Linking,
  Modal,
  PixelRatio,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const IMAGE_BASE_URL =
  "https://wcflondonapp.com/wcf/event_utility/get_image_details?image_name=";

/* ---------- SCALING ---------- */
const fontScale = PixelRatio.getFontScale();
const getFontSize = (size: number) => size / fontScale;

type EventType = {
  "Event Id": number;
  Title: string;
  Location: string;
  "Post Code": string;
  Date: string;
  Time: string;
  Description: string;
  Image: string;
  "Registration Link": string;
  "Registration Required": boolean;
  Type: string;
  "Video Link": string;
  "Video Link Available": boolean;
};

type NewsType = {
  "News Id": number;
  Title: string;
  news_dtls: string;
  Image: string;
  location: string;
  "Video Link": string;
  "Video Link Available": boolean;
};

export default function EventsScreen() {
  const { isDark } = useTheme(); // Using Context for instant theme switching
  const insets = useSafeAreaInsets();

  const theme = {
    background: isDark ? "#141414" : "#F5F5F5",
    surface: isDark ? "#1E1E1E" : "#FFFFFF",
    textPrimary: isDark ? "#F2F2F2" : "#141414",
    textSecondary: isDark ? "#888888" : "#666666",
    border: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)",
    accent: isDark ? "#FFFFFF" : "#141414",
    tabBarBg: isDark ? "#1C1C1E" : "#E8E8E8",
  };

  const [activeTab, setActiveTab] = useState<"Events" | "News">("Events");
  const [events, setEvents] = useState<EventType[]>([]);
  const [news, setNews] = useState<NewsType[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<EventType | NewsType | null>(
    null,
  );

  const fetchData = async () => {
    try {
      const [eventsRes, newsRes] = await Promise.all([
        axios.get(
          "https://wcflondonapp.com/wcf/event_utility/get_events_details",
        ),
        axios.get(
          "https://wcflondonapp.com/wcf/event_utility/get_news_details",
        ),
      ]);
      setEvents(eventsRes.data.Events || []);
      setNews(newsRes.data.News || []);
    } catch (e) {
      console.log("Error fetching events/news:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, []);

  const openLink = async (url: string) => {
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) await Linking.openURL(url);
      else Alert.alert("Cannot open link", url);
    } catch {
      Alert.alert("Error", "Unable to open link");
    }
  };

  const renderCard = (item: EventType | NewsType, isEvent: boolean) => {
    const id = isEvent
      ? (item as EventType)["Event Id"]
      : (item as NewsType)["News Id"];
    const imageUri = item.Image ? `${IMAGE_BASE_URL}${item.Image}` : null;

    return (
      <TouchableOpacity
        key={`${activeTab}-${id}`}
        activeOpacity={0.9}
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
        onPress={() => {
          setSelectedItem(item);
          setModalVisible(true);
        }}
      >
        <Image
          source={{ uri: imageUri || "" }}
          style={styles.cardImage}
          resizeMode="cover"
        />
        <View style={styles.cardBody}>
          <Text
            numberOfLines={2}
            style={[styles.cardTitle, { color: theme.textPrimary }]}
          >
            {item.Title}
          </Text>
          {isEvent && (
            <View style={styles.metaRow}>
              <Ionicons
                name="calendar-outline"
                size={12}
                color={theme.textSecondary}
              />
              <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                {(item as EventType).Date} • {(item as EventType).Time}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* HEADER SECTION */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            Events
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {activeTab === "Events"
              ? `${events.length} upcoming`
              : `${news.length} updates`}
          </Text>
        </View>
      </View>

      {/* TAB SWITCHER */}
      <View style={styles.tabContainer}>
        <View style={[styles.tabBar, { backgroundColor: theme.tabBarBg }]}>
          {(["Events", "News"] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tabBtn,
                activeTab === tab && { backgroundColor: theme.accent },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color:
                      activeTab === tab
                        ? isDark
                          ? "#000"
                          : "#FFF"
                        : theme.textSecondary,
                  },
                  activeTab === tab && { fontWeight: "700" },
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* CONTENT AREA */}
      {loading && !refreshing ? (
        <ActivityIndicator style={{ flex: 1 }} color={theme.textPrimary} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.textPrimary}
              colors={[theme.accent]}
            />
          }
        >
          {(activeTab === "Events" ? events : news).map((item) =>
            renderCard(item, activeTab === "Events"),
          )}
        </ScrollView>
      )}

      {/* DETAIL MODAL */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        statusBarTranslucent
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: theme.surface,
                paddingBottom: insets.bottom + 20,
              },
            ]}
          >
            <View
              style={[styles.modalHandle, { backgroundColor: theme.border }]}
            />
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setModalVisible(false)}
            >
              <Ionicons
                name="close-circle"
                size={28}
                color={theme.textSecondary}
              />
            </TouchableOpacity>

            <ScrollView showsVerticalScrollIndicator={false}>
              {selectedItem?.Image && (
                <Image
                  source={{ uri: `${IMAGE_BASE_URL}${selectedItem.Image}` }}
                  style={styles.modalImage}
                  resizeMode="cover"
                />
              )}
              <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                {selectedItem?.Title}
              </Text>

              {selectedItem && "Event Id" in selectedItem ? (
                <>
                  <View style={styles.modalMetaRow}>
                    <Ionicons
                      name="location-outline"
                      size={14}
                      color={theme.textSecondary}
                    />
                    <Text
                      style={[styles.modalMeta, { color: theme.textSecondary }]}
                    >
                      {selectedItem.Location}, {selectedItem["Post Code"]}
                    </Text>
                  </View>
                  <Text
                    style={[styles.modalDesc, { color: theme.textPrimary }]}
                  >
                    {selectedItem.Description}
                  </Text>
                  {selectedItem["Registration Required"] && (
                    <TouchableOpacity
                      style={[
                        styles.actionBtn,
                        { backgroundColor: theme.accent },
                      ]}
                      onPress={() =>
                        openLink(selectedItem["Registration Link"])
                      }
                    >
                      <Text
                        style={[
                          styles.actionBtnText,
                          { color: isDark ? "#000" : "#FFF" },
                        ]}
                      >
                        Register Now
                      </Text>
                    </TouchableOpacity>
                  )}
                </>
              ) : (
                <Text style={[styles.modalDesc, { color: theme.textPrimary }]}>
                  {(selectedItem as NewsType)?.news_dtls}
                </Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
  title: { fontSize: getFontSize(24), fontWeight: "800", letterSpacing: -0.8 },
  subtitle: { fontSize: getFontSize(13), fontWeight: "500", marginTop: 2 },
  tabContainer: { paddingHorizontal: 20, marginBottom: 15 },
  tabBar: { flexDirection: "row", borderRadius: 12, padding: 4 },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 8,
  },
  tabText: { fontSize: getFontSize(13) },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40 },
  card: {
    borderRadius: 16,
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
  },
  cardImage: { width: "100%", height: 160 },
  cardBody: { padding: 15 },
  cardTitle: { fontSize: getFontSize(15), fontWeight: "700", marginBottom: 6 },
  metaRow: { flexDirection: "row", alignItems: "center" },
  cardSub: { fontSize: getFontSize(11), marginLeft: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  modalContent: {
    maxHeight: "85%",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
  },
  modalHandle: {
    width: 40,
    height: 4,
    alignSelf: "center",
    borderRadius: 2,
    marginBottom: 15,
  },
  closeBtn: { position: "absolute", top: 15, right: 20, zIndex: 10 },
  modalImage: {
    width: "100%",
    height: 200,
    borderRadius: 15,
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: getFontSize(18),
    fontWeight: "800",
    marginBottom: 10,
  },
  modalMetaRow: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  modalMeta: { fontSize: getFontSize(12), marginLeft: 6 },
  modalDesc: {
    fontSize: getFontSize(14),
    lineHeight: 22,
    marginTop: 12,
    marginBottom: 20,
  },
  actionBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 10,
    alignItems: "center",
  },
  actionBtnText: { fontSize: getFontSize(14), fontWeight: "700" },
});
