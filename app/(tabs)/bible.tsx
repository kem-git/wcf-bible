import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Linking,
  Modal,
  PixelRatio,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");
const fontScale = PixelRatio.getFontScale();
const getFontSize = (size: number) => size / fontScale;

const BOOKS = [
  { name: "Genesis", tamilName: "ஆதியாகமம்", testament: "OT", chapters: 50 },
  { name: "Exodus", tamilName: "யாத்திராகமம்", testament: "OT", chapters: 40 },
  {
    name: "Leviticus",
    tamilName: "லேவியராகமம்",
    testament: "OT",
    chapters: 27,
  },
  { name: "Numbers", tamilName: "எண்ணாகமம்", testament: "OT", chapters: 36 },
  { name: "Deuteronomy", tamilName: "உபாகமம்", testament: "OT", chapters: 34 },
  { name: "Joshua", tamilName: "யோசுவா", testament: "OT", chapters: 24 },
  {
    name: "Judges",
    tamilName: "நியாயாதிபதிகள்",
    testament: "OT",
    chapters: 21,
  },
  { name: "Ruth", tamilName: "ரூத்", testament: "OT", chapters: 4 },
  { name: "1 Samuel", tamilName: "I சாமுவேல்", testament: "OT", chapters: 31 },
  { name: "2 Samuel", tamilName: "II சாமுவேல்", testament: "OT", chapters: 24 },
  { name: "1 Kings", tamilName: "I இராஜாக்கள்", testament: "OT", chapters: 22 },
  {
    name: "2 Kings",
    tamilName: "II இராஜாக்கள்",
    testament: "OT",
    chapters: 25,
  },
  {
    name: "1 Chronicles",
    tamilName: "I நாளாகமம்",
    testament: "OT",
    chapters: 29,
  },
  {
    name: "2 Chronicles",
    tamilName: "II நாளாகமம்",
    testament: "OT",
    chapters: 36,
  },
  { name: "Ezra", tamilName: "எஸ்றா", testament: "OT", chapters: 10 },
  { name: "Nehemiah", tamilName: "நெகேமியா", testament: "OT", chapters: 13 },
  { name: "Esther", tamilName: "எஸ்தர்", testament: "OT", chapters: 10 },
  { name: "Job", tamilName: "யோபு", testament: "OT", chapters: 42 },
  { name: "Psalms", tamilName: "சங்கீதம்", testament: "OT", chapters: 150 },
  { name: "Proverbs", tamilName: "நீதிமொழிகள்", testament: "OT", chapters: 31 },
  {
    name: "Ecclesiastes",
    tamilName: "பிரசங்கி",
    testament: "OT",
    chapters: 12,
  },
  {
    name: "Song of Solomon",
    tamilName: "உன்னதப்பாட்டு",
    testament: "OT",
    chapters: 8,
  },
  { name: "Isaiah", tamilName: "ஏசாயா", testament: "OT", chapters: 66 },
  { name: "Jeremiah", tamilName: "எரேமியா", testament: "OT", chapters: 52 },
  { name: "Lamentations", tamilName: "புலம்பல்", testament: "OT", chapters: 5 },
  { name: "Ezekiel", tamilName: "எசேக்கியேல்", testament: "OT", chapters: 48 },
  { name: "Daniel", tamilName: "தானியேல்", testament: "OT", chapters: 12 },
  { name: "Hosea", tamilName: "ஓசியா", testament: "OT", chapters: 14 },
  { name: "Joel", tamilName: "யோவேல்", testament: "OT", chapters: 3 },
  { name: "Amos", tamilName: "ஆமோஸ்", testament: "OT", chapters: 9 },
  { name: "Obadiah", tamilName: "ஒபதியா", testament: "OT", chapters: 1 },
  { name: "Jonah", tamilName: "யோனா", testament: "OT", chapters: 4 },
  { name: "Micah", tamilName: "மீகா", testament: "OT", chapters: 7 },
  { name: "Nahum", tamilName: "நாகூம்", testament: "OT", chapters: 3 },
  { name: "Habakkuk", tamilName: "ஆபகூக்", testament: "OT", chapters: 3 },
  { name: "Zephaniah", tamilName: "செப்பனியா", testament: "OT", chapters: 3 },
  { name: "Haggai", tamilName: "ஆகாய்", testament: "OT", chapters: 2 },
  { name: "Zechariah", tamilName: "சகரியா", testament: "OT", chapters: 14 },
  { name: "Malachi", tamilName: "மல்கியா", testament: "OT", chapters: 4 },
  { name: "Matthew", tamilName: "மத்தேயு", testament: "NT", chapters: 28 },
  { name: "Mark", tamilName: "மாற்கு", testament: "NT", chapters: 16 },
  { name: "Luke", tamilName: "லூக்கா", testament: "NT", chapters: 24 },
  { name: "John", tamilName: "யோவான்", testament: "NT", chapters: 21 },
  { name: "Acts", tamilName: "அப்போஸ்தலர்", testament: "NT", chapters: 28 },
  { name: "Romans", tamilName: "ரோமர்", testament: "NT", chapters: 16 },
  {
    name: "1 Corinthians",
    tamilName: "I கொரிந்தியர்",
    testament: "NT",
    chapters: 16,
  },
  {
    name: "2 Corinthians",
    tamilName: "II கொரிந்தியர்",
    testament: "NT",
    chapters: 13,
  },
  { name: "Galatians", tamilName: "கலாத்தியர்", testament: "NT", chapters: 6 },
  { name: "Ephesians", tamilName: "எபேசியர்", testament: "NT", chapters: 6 },
  {
    name: "Philippians",
    tamilName: "பிலிப்பியர்",
    testament: "NT",
    chapters: 4,
  },
  { name: "Colossians", tamilName: "கொலோசெயர்", testament: "NT", chapters: 4 },
  {
    name: "1 Thessalonians",
    tamilName: "I தெசலோனிக்கேயர்",
    testament: "NT",
    chapters: 5,
  },
  {
    name: "2 Thessalonians",
    tamilName: "II தெசலோனிக்கேயர்",
    testament: "NT",
    chapters: 3,
  },
  {
    name: "1 Timothy",
    tamilName: "I தீமோத்தேயு",
    testament: "NT",
    chapters: 6,
  },
  {
    name: "2 Timothy",
    tamilName: "II தீமோத்தேயு",
    testament: "NT",
    chapters: 4,
  },
  { name: "Titus", tamilName: "தீத்து", testament: "NT", chapters: 3 },
  { name: "Philemon", tamilName: "பிலேமோன்", testament: "NT", chapters: 1 },
  { name: "Hebrews", tamilName: "எபிரெயர்", testament: "NT", chapters: 13 },
  { name: "James", tamilName: "யாக்கோபு", testament: "NT", chapters: 5 },
  { name: "1 Peter", tamilName: "I பேதுரு", testament: "NT", chapters: 5 },
  { name: "2 Peter", tamilName: "II பேதுரு", testament: "NT", chapters: 3 },
  { name: "1 John", tamilName: "I யோவான்", testament: "NT", chapters: 5 },
  { name: "2 John", tamilName: "II யோவான்", testament: "NT", chapters: 1 },
  { name: "3 John", tamilName: "III யோவான்", testament: "NT", chapters: 1 },
  { name: "Jude", tamilName: "யூதா", testament: "NT", chapters: 1 },
  {
    name: "Revelation",
    tamilName: "வெளிப்படுத்தல்",
    testament: "NT",
    chapters: 22,
  },
];

export default function BibleScreen() {
  const { isDark } = useTheme();
  const { reference, t } = useLocalSearchParams<{
    reference?: string;
    t?: string;
  }>();

  const Colors = {
    bg: isDark ? "#141414" : "#F5F5F5",
    surface: isDark ? "#1E1E1E" : "#FFFFFF",
    textPrimary: isDark ? "#F2F2F2" : "#141414",
    textSecondary: isDark ? "#888888" : "#666666",
    border: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)",
    accent: isDark ? "#FFFFFF" : "#141414",
    searchBg: isDark ? "#1C1C1E" : "#E8E8E8",
  };

  const [screen, setScreen] = useState<"books" | "verses">("books");
  const [book, setBook] = useState("Matthew");
  const [chapter, setChapter] = useState(1);
  const [verses, setVerses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [bookFilter, setBookFilter] = useState<"ALL" | "OT" | "NT">("ALL");
  const [lang, setLang] = useState<"EN" | "TA">("EN");
  const [pickerVisible, setPickerVisible] = useState(false);
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});
  const [highlightedVerse, setHighlightedVerse] = useState<number | null>(null);

  // Popup States
  const [infoModalVisible, setInfoModalVisible] = useState(false);
  const [selectedVerseInfo, setSelectedVerseInfo] = useState<{
    note: string;
    videos: string[];
    ref: string;
  } | null>(null);

  const highlightAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef<ScrollView>(null);
  const verseYPositions = useRef<{ [key: number]: number }>({});

  // Helper to remove numbering (e.g., "3. ")
  const cleanVerseText = (text: string) => {
    return text ? text.replace(/^\d+\.\s*/, "").trim() : "";
  };

  const toggleBookmark = async (vIndex: number) => {
    const key = `${book}_${chapter}_${vIndex}`;
    const newMap = { ...bookmarks, [key]: !bookmarks[key] };
    setBookmarks(newMap);
    await AsyncStorage.setItem("wcf_bookmarks", JSON.stringify(newMap));
  };

  const openInfoPopup = (v: any, index: number) => {
    setSelectedVerseInfo({
      note: v.reference_note?.trim() || "No content available for explanation",
      videos: v.video_link || [],
      ref: `${book} ${chapter}:${index + 1}`,
    });
    setInfoModalVisible(true);
  };

  useEffect(() => {
    if (!reference) return;
    try {
      const decoded = decodeURIComponent(reference).trim();
      const match = decoded.match(/(.+)\s(\d+):(\d+)/);
      if (match) {
        const bookPart = match[1].trim().toLowerCase();
        const chapPart = parseInt(match[2]);
        const versePart = parseInt(match[3]);

        const foundBook = BOOKS.find(
          (b) =>
            b.name.toLowerCase() === bookPart ||
            b.name.toLowerCase().replace(/\s/g, "") ===
              bookPart.replace(/\s/g, ""),
        );

        if (foundBook) {
          verseYPositions.current = {};
          setBook(foundBook.name);
          setChapter(chapPart);
          setHighlightedVerse(versePart);
          setScreen("verses");
        }
      }
    } catch (e) {
      console.log("Parsing error:", e);
    }
  }, [reference, t]);

  useEffect(() => {
    const loadData = async () => {
      const savedLang = await AsyncStorage.getItem("wcf_bible_lang");
      if (savedLang) setLang(savedLang as "EN" | "TA");
      const savedMarks = await AsyncStorage.getItem("wcf_bookmarks");
      if (savedMarks) setBookmarks(JSON.parse(savedMarks));
    };
    loadData();
  }, []);

  const fetchChapter = async (b: string, c: number) => {
    setLoading(true);
    try {
      const res = await axios.get(
        "https://wcflondonapp.com/wcf/chapters/get_chapter_verses",
        { params: { language_version: "english_kjv", book: b, chapter: c } },
      );
      setVerses(res.data.verses || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (screen === "verses") fetchChapter(book, chapter);
  }, [book, chapter, screen]);

  useEffect(() => {
    if (!loading && verses.length > 0 && highlightedVerse !== null) {
      const timer = setTimeout(() => {
        const yPos = verseYPositions.current[highlightedVerse];
        if (yPos !== undefined) {
          scrollViewRef.current?.scrollTo({
            y: Math.max(0, yPos - 80),
            animated: true,
          });
          highlightAnim.setValue(0);
          Animated.sequence([
            Animated.timing(highlightAnim, {
              toValue: 1,
              duration: 400,
              useNativeDriver: false,
            }),
            Animated.timing(highlightAnim, {
              toValue: 0,
              duration: 1500,
              useNativeDriver: false,
            }),
          ]).start();
        }
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [loading, verses, highlightedVerse]);

  const openPicker = (bookName?: string) => {
    if (bookName) setBook(bookName);
    setPickerVisible(true);
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closePicker = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => setPickerVisible(false));
  };

  const filteredBooks = useMemo(() => {
    const query = searchText.toLowerCase();
    return BOOKS.filter((b) => {
      const matchesFilter = bookFilter === "ALL" || b.testament === bookFilter;
      const matchesTamil = b.tamilName?.includes(searchText) ?? false;
      const matchesEnglish = b.name?.toLowerCase().includes(query) ?? false;
      return matchesFilter && (matchesTamil || matchesEnglish);
    });
  }, [searchText, bookFilter]);

  const currentBookObj = BOOKS.find((b) => b.name === book);
  const displayName = currentBookObj
    ? lang === "TA"
      ? currentBookObj.tamilName
      : currentBookObj.name
    : book;

  return (
    <SafeAreaView
      edges={["top"]}
      style={[st.container, { backgroundColor: Colors.bg }]}
    >
      {/* Header */}
      <View style={st.header}>
        {screen === "verses" ? (
          <View style={st.headerContent}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Pressable
                onPress={() => {
                  setScreen("books");
                  setHighlightedVerse(null);
                }}
                style={st.iconBtn}
              >
                <Ionicons
                  name="chevron-back"
                  size={22}
                  color={Colors.textPrimary}
                />
              </Pressable>
              <Pressable onPress={() => openPicker()} style={st.headerTitleBtn}>
                <View>
                  <Text style={[st.headerTitle, { color: Colors.textPrimary }]}>
                    {displayName} {chapter}
                  </Text>
                  <Text style={[st.subtitle, { color: Colors.textSecondary }]}>
                    King James Version
                  </Text>
                </View>
                <Ionicons
                  name="chevron-down"
                  size={12}
                  color={Colors.textSecondary}
                  style={{ marginLeft: 6, marginTop: -8 }}
                />
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={st.headerContent}>
            <View>
              <Text
                style={[st.headerTitleLarge, { color: Colors.textPrimary }]}
              >
                {lang === "TA" ? "வேதாகமம்" : "The Bible"}
              </Text>
              <Text style={[st.subtitle, { color: Colors.textSecondary }]}>
                {lang === "TA" ? "புனித வேதாகமம்" : "The Holy Scriptures"}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                const nl = lang === "TA" ? "EN" : "TA";
                setLang(nl);
                AsyncStorage.setItem("wcf_bible_lang", nl);
              }}
              style={[
                st.badge,
                { backgroundColor: Colors.surface, borderColor: Colors.border },
              ]}
            >
              <Text style={[st.langToggleText, { color: Colors.textPrimary }]}>
                {lang}
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Main Content */}
      <View style={{ flex: 1 }}>
        {screen === "books" ? (
          <>
            <View style={st.searchContainer}>
              <View
                style={[
                  st.searchInner,
                  {
                    backgroundColor: Colors.searchBg,
                    borderColor: Colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="search"
                  size={18}
                  color={Colors.textSecondary}
                  style={st.searchIcon}
                />
                <TextInput
                  placeholder={lang === "TA" ? "தேடுக..." : "Search books..."}
                  placeholderTextColor={Colors.textSecondary}
                  style={[st.searchInput, { color: Colors.textPrimary }]}
                  value={searchText}
                  onChangeText={setSearchText}
                  autoCorrect={false}
                />
              </View>
              <View style={st.pillsContainer}>
                {["ALL", "OT", "NT"].map((f: any) => (
                  <Pressable
                    key={f}
                    onPress={() => setBookFilter(f)}
                    style={[
                      st.pill,
                      {
                        backgroundColor:
                          bookFilter === f ? Colors.accent : Colors.surface,
                        borderColor: Colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        st.pillText,
                        {
                          color:
                            bookFilter === f
                              ? isDark
                                ? "#000"
                                : "#FFF"
                              : Colors.textSecondary,
                        },
                      ]}
                    >
                      {f}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {filteredBooks.map((item) => (
                <Pressable
                  key={item.name}
                  style={[st.bookItem, { borderBottomColor: Colors.border }]}
                  onPress={() => openPicker(item.name)}
                >
                  <View
                    style={[
                      st.bookIconContainer,
                      { backgroundColor: Colors.surface },
                    ]}
                  >
                    <Ionicons
                      name="book-outline"
                      size={18}
                      color={Colors.textSecondary}
                    />
                  </View>
                  <View style={st.bookTextContent}>
                    <Text
                      style={[st.bookNameMain, { color: Colors.textPrimary }]}
                    >
                      {lang === "TA" ? item.tamilName : item.name}
                    </Text>
                    <Text
                      style={[st.bookSubText, { color: Colors.textSecondary }]}
                    >
                      {item.chapters} Chapters • {item.testament}
                    </Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={14}
                    color={Colors.border}
                  />
                </Pressable>
              ))}
            </ScrollView>
          </>
        ) : (
          <ScrollView
            ref={scrollViewRef}
            contentContainerStyle={st.verseScroll}
            showsVerticalScrollIndicator={false}
          >
            {loading ? (
              <ActivityIndicator
                color={Colors.textSecondary}
                style={{ marginTop: 50 }}
              />
            ) : (
              verses.map((v, i) => {
                const verseNum = i + 1;
                const isHighlighted = highlightedVerse === verseNum;
                const cleanedText = cleanVerseText(v.verse);
                return (
                  <Animated.View
                    key={i}
                    onLayout={(e) => {
                      verseYPositions.current[verseNum] =
                        e.nativeEvent.layout.y;
                    }}
                    style={[
                      st.verseCard,
                      {
                        backgroundColor: Colors.surface,
                        borderColor: isHighlighted
                          ? Colors.textSecondary
                          : Colors.border,
                        borderWidth: isHighlighted ? 2 : 1,
                      },
                    ]}
                  >
                    <Pressable
                      onLongPress={() => toggleBookmark(i)}
                      style={st.verseBody}
                    >
                      <Text
                        style={[
                          st.verseTextNovel,
                          { color: Colors.textPrimary },
                        ]}
                      >
                        <Text
                          style={{
                            fontWeight: "700",
                            fontSize: 13,
                            color: Colors.textSecondary,
                          }}
                        >
                          {verseNum}{" "}
                        </Text>
                        {cleanedText}
                      </Text>
                    </Pressable>
                    <View
                      style={[
                        st.verseActions,
                        { borderTopColor: Colors.border },
                      ]}
                    >
                      <View style={st.verseLeftActions}>
                        <Pressable
                          onPress={() => toggleBookmark(i)}
                          style={st.actionBtn}
                        >
                          <Ionicons
                            name={
                              bookmarks[`${book}_${chapter}_${i}`]
                                ? "bookmark"
                                : "bookmark-outline"
                            }
                            size={18}
                            color={
                              bookmarks[`${book}_${chapter}_${i}`]
                                ? Colors.textPrimary
                                : Colors.textSecondary
                            }
                          />
                        </Pressable>
                        <Pressable
                          onPress={() =>
                            Share.share({
                              message: `${book} ${chapter}:${verseNum}\n\n${cleanedText}`,
                            })
                          }
                          style={st.actionBtn}
                        >
                          <Ionicons
                            name="share-outline"
                            size={18}
                            color={Colors.textSecondary}
                          />
                        </Pressable>
                        <Pressable
                          onPress={() => openInfoPopup(v, i)}
                          style={st.actionBtn}
                        >
                          <Ionicons
                            name="information-circle-outline"
                            size={20}
                            color={Colors.textSecondary}
                          />
                        </Pressable>
                      </View>
                    </View>
                  </Animated.View>
                );
              })
            )}
          </ScrollView>
        )}
      </View>

      {/* Info Modal */}
      <Modal visible={infoModalVisible} transparent animationType="fade">
        <View style={st.modalOverlay}>
          <View style={[st.modalContent, { backgroundColor: Colors.surface }]}>
            <View style={st.modalHeader}>
              <Text style={[st.modalTitle, { color: Colors.textPrimary }]}>
                {selectedVerseInfo?.ref}
              </Text>
              <Pressable onPress={() => setInfoModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text
                style={[st.modalSectionTitle, { color: Colors.textSecondary }]}
              >
                REFERENCE NOTE
              </Text>
              <Text style={[st.modalBodyText, { color: Colors.textPrimary }]}>
                {selectedVerseInfo?.note}
              </Text>
              {selectedVerseInfo?.videos &&
                selectedVerseInfo.videos.length > 0 && (
                  <>
                    <Text
                      style={[
                        st.modalSectionTitle,
                        { color: Colors.textSecondary, marginTop: 20 },
                      ]}
                    >
                      VIDEO LESSONS
                    </Text>
                    {selectedVerseInfo.videos.map((link, idx) => (
                      <Pressable
                        key={idx}
                        style={st.videoLinkBtn}
                        onPress={() => Linking.openURL(link)}
                      >
                        <Ionicons
                          name="logo-youtube"
                          size={20}
                          color="#FF0000"
                        />
                        <Text style={st.videoLinkText}>
                          Watch Lesson {idx + 1}
                        </Text>
                      </Pressable>
                    ))}
                  </>
                )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Chapter Picker */}
      {pickerVisible && (
        <View style={StyleSheet.absoluteFill}>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { opacity: fadeAnim, backgroundColor: "rgba(0,0,0,0.5)" },
            ]}
          >
            <Pressable style={{ flex: 1 }} onPress={closePicker} />
          </Animated.View>
          <Animated.View
            style={[
              st.bottomPicker,
              { transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View
              style={[st.pickerContainer, { backgroundColor: Colors.surface }]}
            >
              <View
                style={[st.pullIndicator, { backgroundColor: Colors.border }]}
              />
              <View style={st.pickerHeader}>
                <Text style={[st.pickerTitle, { color: Colors.textPrimary }]}>
                  {displayName}
                </Text>
                <Pressable
                  onPress={closePicker}
                  style={[st.closeCircle, { backgroundColor: Colors.bg }]}
                >
                  <Ionicons name="close" size={16} color={Colors.textPrimary} />
                </Pressable>
              </View>
              <ScrollView
                contentContainerStyle={st.chapterGrid}
                showsVerticalScrollIndicator={false}
              >
                {Array.from(
                  { length: currentBookObj?.chapters || 0 },
                  (_, i) => i + 1,
                ).map((num) => (
                  <Pressable
                    key={num}
                    style={[
                      st.chapterBtn,
                      {
                        backgroundColor:
                          chapter === num ? Colors.accent : Colors.bg,
                        borderColor: Colors.border,
                      },
                    ]}
                    onPress={() => {
                      setChapter(num);
                      setScreen("verses");
                      setHighlightedVerse(null);
                      closePicker();
                    }}
                  >
                    <Text
                      style={[
                        st.chapterBtnText,
                        {
                          color:
                            chapter === num
                              ? isDark
                                ? "#000"
                                : "#FFF"
                              : Colors.textPrimary,
                        },
                      ]}
                    >
                      {num}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </Animated.View>
        </View>
      )}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10 },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { fontSize: getFontSize(18), fontWeight: "700" },
  headerTitleLarge: { fontSize: getFontSize(24), fontWeight: "800" },
  subtitle: { fontSize: getFontSize(12), fontWeight: "500" },
  headerTitleBtn: { flexDirection: "row", alignItems: "center" },
  iconBtn: { paddingRight: 10 },
  badge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  langToggleText: { fontWeight: "700", fontSize: 12 },
  searchContainer: { paddingHorizontal: 20, paddingBottom: 10 },
  searchInner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    height: 46,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: getFontSize(14), height: "100%" },
  pillsContainer: { flexDirection: "row", marginTop: 10, gap: 8 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  pillText: { fontWeight: "600", fontSize: 11 },
  bookItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  bookIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },
  bookTextContent: { flex: 1 },
  bookNameMain: { fontSize: getFontSize(15), fontWeight: "600" },
  bookSubText: { fontSize: 11 },
  verseScroll: { paddingHorizontal: 16, paddingVertical: 10 },
  verseCard: { borderRadius: 12, marginBottom: 8, padding: 14, borderWidth: 1 },
  verseBody: { marginBottom: 10 },
  verseTextNovel: {
    fontSize: getFontSize(16),
    lineHeight: 26,
    fontWeight: "400",
  },
  verseActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    paddingTop: 10,
  },
  verseLeftActions: { flexDirection: "row", gap: 20 },
  actionBtn: { padding: 4 },
  bottomPicker: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.55,
  },
  pickerContainer: {
    flex: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
  },
  pullIndicator: {
    width: 30,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 12,
    opacity: 0.3,
  },
  pickerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  pickerTitle: { fontSize: 18, fontWeight: "700" },
  closeCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  chapterGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingBottom: 40,
    rowGap: 12,
  },
  chapterBtn: {
    width: (SCREEN_WIDTH - 68) / 5,
    height: (SCREEN_WIDTH - 68) / 5,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  chapterBtnText: { fontSize: 12, fontWeight: "600" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: { borderRadius: 20, padding: 20, maxHeight: "80%" },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  modalTitle: { fontSize: 18, fontWeight: "800" },
  modalSectionTitle: { fontSize: 11, fontWeight: "800", marginBottom: 5 },
  modalBodyText: { fontSize: 15, lineHeight: 22 },
  videoLinkBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,0,0,0.05)",
    padding: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  videoLinkText: { marginLeft: 10, color: "#FF0000", fontWeight: "600" },
});
