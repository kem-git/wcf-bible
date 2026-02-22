import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Linking,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const API_URL = "https://wcflondonapp.com/wcf/home_screen/home_screen_info";
const IMAGE_BASE_URL =
  "https://wcflondonapp.com/wcf/event_utility/get_image_details?image_name=";

interface Verse {
  id: number;
  description: string;
  imageUrl: string;
}

interface YoutubeVideo {
  id: string;
  title: string;
  youtubeUrl: string;
  thumbnail: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  const [verses, setVerses] = useState<Verse[]>([]);
  const [youtubeVideos, setYoutubeVideos] = useState<YoutubeVideo[]>([]);
  const [storyVisible, setStoryVisible] = useState(false);
  const [currentVerseIndex, setCurrentVerseIndex] = useState(0);

  const flatListRef = useRef<FlatList>(null);
  const animatedY = useRef(new Animated.Value(0)).current;
  const autoAdvanceTimer = useRef<NodeJS.Timeout | null>(null);

  /* ---------------------------
     YOUTUBE ID SAFE EXTRACTION
  ----------------------------*/
  const getYoutubeId = (url: string) => {
    const match = url.match(/(?:youtube\.com\/.*v=|youtu\.be\/)([^&]+)/);
    return match ? match[1] : null;
  };

  /* ---------------------------
     FETCH DATA
  ----------------------------*/
  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      const res = await axios.get(API_URL);

      const verseData: Verse[] = res.data.verse_info_links || [];
      const formattedVerses = verseData.slice(-3);
      setVerses(formattedVerses);

      const recentVideos = (res.data.youtube_links || []).map((v: any) => {
        const id = getYoutubeId(v.youtubeUrl);
        return {
          id: String(v.id),
          title: v.title,
          youtubeUrl: v.youtubeUrl,
          thumbnail: id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : "",
        };
      });

      setYoutubeVideos(recentVideos);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  /* ---------------------------
     AUTO ADVANCE FIXED
  ----------------------------*/
  useEffect(() => {
    if (storyVisible) {
      startAutoAdvance();
    } else {
      stopAutoAdvance();
    }

    return () => stopAutoAdvance();
  }, [storyVisible]);

  const startAutoAdvance = () => {
    stopAutoAdvance();

    autoAdvanceTimer.current = setInterval(() => {
      setCurrentVerseIndex((prev) => {
        if (prev < verses.length - 1) {
          goToVerse(prev + 1);
          return prev + 1;
        } else {
          setStoryVisible(false);
          return prev;
        }
      });
    }, 5000);
  };

  const stopAutoAdvance = () => {
    if (autoAdvanceTimer.current) {
      clearInterval(autoAdvanceTimer.current);
      autoAdvanceTimer.current = null;
    }
  };

  /* ---------------------------
     NAVIGATION
  ----------------------------*/
  const navigateToVerse = (description: string) => {
    const match = description.match(
      /(Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalms|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation)\s+(\d+)(?::(\d+))?/i,
    );

    if (match) {
      const [_, book, chapter, verse] = match;
      const query = verse
        ? `?book=${book}&chapter=${chapter}&verse=${verse}`
        : `?book=${book}&chapter=${chapter}`;
      router.push(`/bible${query}`);
    } else {
      router.push(`/bible`);
    }

    setStoryVisible(false);
  };

  /* ---------------------------
     STORY CONTROLS
  ----------------------------*/
  const goToVerse = (index: number) => {
    setCurrentVerseIndex(index);
    flatListRef.current?.scrollToIndex({ index, animated: true });
    snapBack();
  };

  const snapBack = () => {
    Animated.spring(animatedY, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 8,
    }).start();
  };

  const openStory = () => {
    if (!verses.length) return;

    const todayIndex = verses.length - 1;
    setStoryVisible(true);
    setCurrentVerseIndex(todayIndex);

    setTimeout(() => {
      flatListRef.current?.scrollToIndex({
        index: todayIndex,
        animated: false,
      });
    }, 150);
  };

  const getVerseLabel = (index: number): string => {
    const diff = verses.length - 1 - index;
    if (diff === 0) return "Today's Verse";
    if (diff === 1) return "Yesterday's Verse";
    return `${diff} Days Ago`;
  };

  /* ---------------------------
     SWIPE GESTURE
  ----------------------------*/
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dy) > 20,

      onPanResponderMove: (_, gestureState) => {
        animatedY.setValue(gestureState.dy);
      },

      onPanResponderRelease: (_, gestureState) => {
        const threshold = screenHeight * 0.15;

        if (gestureState.dy > threshold && currentVerseIndex > 0) {
          goToVerse(currentVerseIndex - 1);
        } else if (
          gestureState.dy < -threshold &&
          currentVerseIndex < verses.length - 1
        ) {
          goToVerse(currentVerseIndex + 1);
        } else {
          snapBack();
        }
      },
    }),
  ).current;

  /* ---------------------------
     UI
  ----------------------------*/
  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: isDarkMode ? "#000" : "#F5F5F5" },
      ]}
    >
      {/* --- MAIN CONTENT --- */}
      <FlatList
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <Text
                style={[
                  styles.logoText,
                  { color: isDarkMode ? "#FFF" : "#000" },
                ]}
              >
                WCF
              </Text>
              <Text
                style={[
                  styles.logoSubText,
                  { color: isDarkMode ? "#FFF" : "#000" },
                ]}
              >
                World Christian Fellowship
              </Text>
            </View>

            <View
              style={[
                styles.dateCard,
                { backgroundColor: isDarkMode ? "#1C1C1E" : "#FFF" },
              ]}
            >
              <Text
                style={[
                  styles.greetingText,
                  { color: isDarkMode ? "#FFF" : "#000" },
                ]}
              >
                {new Date().getHours() < 12 ? "Good morning" : "Good afternoon"}
              </Text>
              <Text
                style={[
                  styles.dateText,
                  { color: isDarkMode ? "#FFF" : "#000" },
                ]}
              >
                {new Date().toLocaleDateString(undefined, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </Text>
            </View>

            {verses.length > 0 && (
              <TouchableOpacity
                style={styles.dailyVerseCard}
                onPress={openStory}
                activeOpacity={0.9}
              >
                <Image
                  source={{
                    uri: `${IMAGE_BASE_URL}${verses[verses.length - 1].imageUrl}`,
                  }}
                  style={styles.verseImage}
                />
                <View style={styles.verseOverlay}>
                  <Text style={styles.dailyVerseLabel}>Today's Verse</Text>
                  <Text style={styles.dailyVerseText} numberOfLines={3}>
                    {verses[verses.length - 1].description.split("\n")[0]}
                  </Text>
                  <View style={styles.readVerseButton}>
                    <Text style={styles.readVerseButtonText}>Open Story</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}

            <Text
              style={[
                styles.sectionHeading,
                { color: isDarkMode ? "#FFF" : "#000" },
              ]}
            >
              Recent Uploads
            </Text>
          </>
        }
        data={youtubeVideos}
        horizontal
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.youtubeCard,
              { backgroundColor: isDarkMode ? "#1E1E1E" : "#FFF" },
            ]}
            onPress={() => Linking.openURL(item.youtubeUrl)}
          >
            <Image
              source={{ uri: item.thumbnail }}
              style={styles.youtubeThumbnail}
            />
            <Text
              style={[
                styles.youtubeTitle,
                { color: isDarkMode ? "#FFF" : "#000" },
              ]}
              numberOfLines={2}
            >
              {item.title}
            </Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}
      />

      {/* --- STORY MODAL --- */}
      <Modal visible={storyVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={StyleSheet.absoluteFill} {...panResponder.panHandlers} />

          <Pressable
            style={styles.closeButton}
            onPress={() => setStoryVisible(false)}
          >
            <Ionicons name="close" size={34} color="#FFF" />
          </Pressable>

          <Animated.View
            style={{ flex: 1, transform: [{ translateY: animatedY }] }}
          >
            <FlatList
              ref={flatListRef}
              data={verses}
              keyExtractor={(_, i) => i.toString()}
              scrollEnabled={false}
              pagingEnabled
              onScrollToIndexFailed={(info) => {
                setTimeout(() => {
                  flatListRef.current?.scrollToIndex({
                    index: info.index,
                    animated: true,
                  });
                }, 300);
              }}
              getItemLayout={(_, index) => ({
                length: screenHeight,
                offset: screenHeight * index,
                index,
              })}
              renderItem={({ item, index }) => (
                <View style={{ width: screenWidth, height: screenHeight }}>
                  <Image
                    source={{ uri: `${IMAGE_BASE_URL}${item.imageUrl}` }}
                    style={styles.storyImage}
                  />
                  <View style={styles.vignetteOverlay} />
                  <View style={styles.storyOverlay}>
                    <Text style={styles.storyLabel}>
                      {getVerseLabel(index)}
                    </Text>
                    <Text style={styles.storyText}>{item.description}</Text>
                    <TouchableOpacity
                      style={styles.readVerseButtonStory}
                      onPress={() => navigateToVerse(item.description)}
                    >
                      <Text style={styles.readVerseButtonText}>
                        Read in Bible
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            />
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* --- STYLES (UNCHANGED) --- */
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { marginBottom: 24, alignItems: "center", marginTop: 10 },
  logoText: { fontSize: 32, fontWeight: "900" },
  logoSubText: { fontSize: 14, fontWeight: "300" },
  dateCard: { borderRadius: 16, padding: 16, marginBottom: 24 },
  greetingText: { fontSize: 20, fontWeight: "700" },
  dateText: { fontSize: 15, opacity: 0.7 },
  dailyVerseCard: {
    width: "100%",
    height: 350,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 30,
  },
  verseImage: { ...StyleSheet.absoluteFillObject },
  verseOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  dailyVerseLabel: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 14,
    textTransform: "uppercase",
  },
  dailyVerseText: {
    color: "#FFF",
    fontSize: 22,
    fontWeight: "800",
    marginVertical: 10,
  },
  readVerseButton: {
    backgroundColor: "#FFF",
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
    width: 120,
  },
  readVerseButtonText: { color: "#000", fontWeight: "700" },
  modalContainer: { flex: 1, backgroundColor: "#000" },
  closeButton: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 99,
    padding: 5,
  },
  storyImage: { width: screenWidth, height: screenHeight, resizeMode: "cover" },
  vignetteOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  storyOverlay: {
    position: "absolute",
    bottom: 100,
    alignSelf: "center",
    width: "85%",
    alignItems: "center",
  },
  storyLabel: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
    opacity: 0.8,
  },
  storyText: {
    color: "#FFF",
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 30,
  },
  readVerseButtonStory: {
    backgroundColor: "#FFF",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 15,
    marginTop: 25,
  },
  sectionHeading: { fontSize: 20, fontWeight: "700", marginBottom: 15 },
  youtubeCard: { width: 220, marginRight: 15 },
  youtubeThumbnail: { width: "100%", height: 125, borderRadius: 12 },
  youtubeTitle: { fontWeight: "600", marginTop: 8, fontSize: 14 },
});
