import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Image,
  Linking,
  Modal,
  PanResponder,
  PixelRatio,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext";

const API_URL = "https://wcflondonapp.com/wcf/home_screen/home_screen_info";
const IMAGE_BASE_URL =
  "https://wcflondonapp.com/wcf/event_utility/get_image_details?image_name=";

const fontScale = PixelRatio.getFontScale();
const getFontSize = (size: number) => size / fontScale;

export default function HomeScreen() {
  const router = useRouter();
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const theme = {
    background: isDark ? "#141414" : "#F5F5F5",
    surface: isDark ? "#1E1E1E" : "#FFFFFF",
    text: isDark ? "#F2F2F2" : "#141414",
    subtext: isDark ? "#888888" : "#666666",
    border: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)",
  };

  const [verses, setVerses] = useState<any[]>([]);
  const [youtubeVideos, setYoutubeVideos] = useState<any[]>([]);
  const [storyVisible, setStoryVisible] = useState(false);
  const [currentVerseIndex, setCurrentVerseIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const panY = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > 20 && Math.abs(gestureState.dx) < 20;
      },
      onPanResponderMove: (_, gestureState) => {
        panY.setValue(gestureState.dy);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (Math.abs(gestureState.dy) > 150) {
          setStoryVisible(false);
          setTimeout(() => panY.setValue(0), 300);
        } else {
          Animated.spring(panY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    }),
  ).current;

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      const res = await axios.get(API_URL);
      const rawVerses = (res.data.verse_info_links || []).slice(-3).reverse();
      const labels = ["Today", "Yesterday", "2 days ago"];
      setVerses(
        rawVerses.map((v: any, i: number) => ({
          ...v,
          timeLabel: labels[i] || "Past",
        })),
      );

      const vids = (res.data.youtube_links || []).map((v: any) => ({
        id: String(v.id),
        title: v.title,
        youtubeUrl: v.youtubeUrl,
        thumbnail: `https://img.youtube.com/vi/${
          v.youtubeUrl.split("v=")[1]?.split("&")[0]
        }/hqdefault.jpg`,
      }));
      setYoutubeVideos(vids);
    } catch (e) {
      console.error(e);
    }
  };

  const handleShare = async (verse: any) => {
    try {
      await Share.share({
        message: `"${verse.description}"\n\n- WCF Bible`,
      });
    } catch (error) {
      console.log("Error sharing:", error);
    }
  };

  const handleReadVerse = (verse: any) => {
    setStoryVisible(false);

    const ref = verse.title || verse.reference || "";

    if (!ref) {
      console.warn("No reference found for this verse");
      return;
    }

    // FIX 1: Use router.navigate to switch tabs without stacking history.
    // Pass t: Date.now() so the Bible screen's useEffect always re-fires,
    // even when the same reference is tapped twice in a row.
    router.navigate({
      pathname: "/bible",
      params: { reference: ref, t: Date.now() },
    });
  };

  const tapNext = () => {
    if (currentVerseIndex < verses.length - 1) {
      const nextIndex = currentVerseIndex + 1;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setCurrentVerseIndex(nextIndex);
    }
  };

  const tapPrev = () => {
    if (currentVerseIndex > 0) {
      const prevIndex = currentVerseIndex - 1;
      flatListRef.current?.scrollToIndex({ index: prevIndex, animated: true });
      setCurrentVerseIndex(prevIndex);
    }
  };

  const renderStoryItem = ({ item, index }: { item: any; index: number }) => {
    return (
      <View style={{ width: screenWidth, height: screenHeight }}>
        <Image
          source={{ uri: `${IMAGE_BASE_URL}${item.imageUrl}` }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: "rgba(0,0,0,0.65)" },
          ]}
        />

        <View style={styles.tapZonesContainer}>
          <TouchableOpacity
            activeOpacity={1}
            style={styles.tapZone}
            onPress={tapPrev}
          />
          <TouchableOpacity
            activeOpacity={1}
            style={styles.tapZone}
            onPress={tapNext}
          />
        </View>

        <View style={[styles.storyHeader, { top: insets.top + 10 }]}>
          <Text style={styles.storyTimeLabel}>{item.timeLabel}</Text>
          <View style={styles.storyHeaderRight}>
            <TouchableOpacity
              onPress={() => handleShare(item)}
              style={styles.iconButton}
            >
              <Ionicons name="ellipsis-horizontal" size={26} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setStoryVisible(false)}
              style={styles.iconButton}
            >
              <Ionicons name="close" size={32} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.storyContentCenter}>
          <Text style={styles.storyVerseText}>{item.description}</Text>
        </View>

        <View style={[styles.storyFooter, { bottom: insets.bottom + 30 }]}>
          <TouchableOpacity
            style={styles.readVerseBtn}
            activeOpacity={0.8}
            onPress={() => handleReadVerse(item)}
          >
            <Text style={styles.readVerseBtnText}>Read Verse</Text>
            <Ionicons name="chevron-forward" size={16} color="#000" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 10,
          paddingBottom: 40,
        }}
      >
        <View style={styles.headerCentered}>
          <Text style={[styles.logoText, { color: theme.text }]}>WCF</Text>
          <Text style={[styles.logoSubText, { color: theme.subtext }]}>
            World Christian Fellowship
          </Text>
        </View>

        <View style={styles.contentPadding}>
          <View
            style={[
              styles.dateCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.greetingText, { color: theme.text }]}>
              {new Date().getHours() < 12 ? "Good morning" : "Good afternoon"}
            </Text>
            <Text style={[styles.dateText, { color: theme.subtext }]}>
              {new Date().toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </Text>
          </View>

          {verses.length > 0 && (
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.verticalVerse}
              onPress={() => setStoryVisible(true)}
            >
              <Image
                source={{ uri: `${IMAGE_BASE_URL}${verses[0].imageUrl}` }}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.verseOverlay}>
                <View style={styles.tagBadge}>
                  <Text style={styles.verseTag}>DAILY VERSE</Text>
                </View>
                <Text numberOfLines={3} style={styles.verseTextMain}>
                  {verses[0].description}
                </Text>
              </View>
            </TouchableOpacity>
          )}

          <Text style={[styles.sectionHeading, { color: theme.text }]}>
            Recent Videos
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -20, paddingLeft: 20 }}
          >
            {youtubeVideos.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.videoCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
                onPress={() => Linking.openURL(item.youtubeUrl)}
              >
                <Image
                  source={{ uri: item.thumbnail }}
                  style={styles.videoThumb}
                />
                <View style={{ padding: 10 }}>
                  <Text
                    numberOfLines={2}
                    style={[styles.videoTitle, { color: theme.text }]}
                  >
                    {item.title}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      <Modal
        visible={storyVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.modalBackground}>
          <Animated.View
            style={[
              styles.animatedStoryWrapper,
              { transform: [{ translateY: panY }] },
            ]}
            {...panResponder.panHandlers}
          >
            <FlatList
              ref={flatListRef}
              data={verses}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, index) => index.toString()}
              renderItem={renderStoryItem}
              onMomentumScrollEnd={(e) => {
                const newIndex = Math.round(
                  e.nativeEvent.contentOffset.x / screenWidth,
                );
                setCurrentVerseIndex(newIndex);
              }}
            />
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerCentered: { alignItems: "center", marginBottom: 30, marginTop: 10 },
  logoText: { fontSize: getFontSize(28), fontWeight: "900", letterSpacing: -1 },
  logoSubText: {
    fontSize: getFontSize(11),
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 2,
  },
  contentPadding: { paddingHorizontal: 20 },
  dateCard: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 20 },
  greetingText: { fontSize: getFontSize(15), fontWeight: "700" },
  dateText: { fontSize: getFontSize(12), marginTop: 2 },
  verticalVerse: {
    height: 380,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 25,
  },
  verseOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  tagBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8,
  },
  verseTag: { color: "#FFF", fontSize: getFontSize(9), fontWeight: "800" },
  verseTextMain: {
    color: "#FFF",
    fontSize: getFontSize(14),
    fontWeight: "600",
    lineHeight: 20,
  },
  sectionHeading: {
    fontSize: getFontSize(16),
    fontWeight: "800",
    marginBottom: 15,
  },
  videoCard: {
    width: 220,
    marginRight: 15,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  videoThumb: { width: "100%", height: 120 },
  videoTitle: { fontSize: getFontSize(12), fontWeight: "600" },

  modalBackground: { flex: 1, backgroundColor: "#000" },
  animatedStoryWrapper: { flex: 1 },
  tapZonesContainer: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "row",
    zIndex: 1,
  },
  tapZone: { flex: 1 },
  storyHeader: {
    position: "absolute",
    left: 20,
    right: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 10,
  },
  storyTimeLabel: {
    color: "#FFF",
    fontSize: getFontSize(14),
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  storyHeaderRight: { flexDirection: "row", alignItems: "center" },
  iconButton: { padding: 8, marginLeft: 5 },
  storyContentCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
    zIndex: 5,
  },
  storyVerseText: {
    color: "#FFF",
    fontSize: getFontSize(22),
    lineHeight: 34,
    fontWeight: "600",
    textAlign: "center",
  },
  storyFooter: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 10,
  },
  readVerseBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
  },
  readVerseBtnText: {
    color: "#000",
    fontSize: getFontSize(14),
    fontWeight: "800",
    marginRight: 6,
  },
});
