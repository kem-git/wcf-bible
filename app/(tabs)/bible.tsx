import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Linking,
  Modal,
  PanResponder,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';

const BOOKS = [
  { name: 'Genesis', testament: 'OT' },
  { name: 'Exodus', testament: 'OT' },
  { name: 'Leviticus', testament: 'OT' },
  { name: 'Numbers', testament: 'OT' },
  { name: 'Deuteronomy', testament: 'OT' },
  { name: 'Joshua', testament: 'OT' },
  { name: 'Judges', testament: 'OT' },
  { name: 'Ruth', testament: 'OT' },
  { name: '1 Samuel', testament: 'OT' },
  { name: '2 Samuel', testament: 'OT' },
  { name: 'Matthew', testament: 'NT' },
  { name: 'Mark', testament: 'NT' },
  { name: 'Luke', testament: 'NT' },
  { name: 'John', testament: 'NT' },
  { name: 'Acts', testament: 'NT' },
  { name: 'Romans', testament: 'NT' },
  { name: '1 Corinthians', testament: 'NT' },
  { name: '2 Corinthians', testament: 'NT' },
  { name: 'Galatians', testament: 'NT' },
  { name: 'Ephesians', testament: 'NT' },
  { name: 'Philippians', testament: 'NT' },
  { name: 'Colossians', testament: 'NT' },
  { name: 'Hebrews', testament: 'NT' },
  { name: 'James', testament: 'NT' },
  { name: '1 Peter', testament: 'NT' },
  { name: '2 Peter', testament: 'NT' },
  { name: '1 John', testament: 'NT' },
  { name: '2 John', testament: 'NT' },
  { name: '3 John', testament: 'NT' },
  { name: 'Jude', testament: 'NT' },
  { name: 'Revelation', testament: 'NT' },
];

type Screen = 'books' | 'chapters' | 'verses';

export default function BibleScreen() {
  const dark = useColorScheme() === 'dark';
  const searchParams = useLocalSearchParams<{ book?: string; chapter?: string; verse?: string }>();

  const [screen, setScreen] = useState<Screen>('books');
  const [book, setBook] = useState<string>(searchParams.book || 'Matthew');
  const [chapter, setChapter] = useState<number>(searchParams.chapter ? parseInt(searchParams.chapter, 10) : 1);
  const [targetVerse, setTargetVerse] = useState<number | undefined>(
    searchParams.verse ? parseInt(searchParams.verse, 10) : undefined
  );
  const [verses, setVerses] = useState<any[]>([]);
  const [noteVisible, setNoteVisible] = useState(false);
  const [note, setNote] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'OT' | 'NT'>('ALL');
  const [sort, setSort] = useState<'CHRON' | 'ALPHA'>('CHRON');
  const verseScrollRef = useRef<ScrollView>(null);

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dx > 25,
      onPanResponderRelease: () => {
        if (screen === 'chapters') setScreen('books');
        if (screen === 'verses') setScreen('chapters');
      },
    })
  ).current;

  // Fetch verses
  useEffect(() => {
    if (book && chapter) {
      axios
        .get('https://wcflondonapp.com/wcf/chapters/get_chapter_verses', {
          params: { language_version: 'english_kjv', book, chapter },
        })
        .then(res => {
          setVerses(res.data.verses || []);
          // If there's a target verse, scroll to it
          if (targetVerse) {
            setTimeout(() => {
              verseScrollRef.current?.scrollToEnd({ animated: true });
            }, 200);
          }
        })
        .catch(err => console.log('Fetch verses error:', err));
    }
  }, [book, chapter, targetVerse]);

  const filteredBooks = useMemo(() => {
    let list = BOOKS.filter(
      b =>
        b.name.toLowerCase().includes(search.toLowerCase()) &&
        (filter === 'ALL' || b.testament === filter)
    );
    if (sort === 'ALPHA') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [search, filter, sort]);

  const Header = ({ title, canBack }: { title: string; canBack?: boolean }) => (
    <View style={styles.header}>
      {canBack ? (
        <Pressable
          onPress={() => {
            if (screen === 'chapters') setScreen('books');
            if (screen === 'verses') setScreen('chapters');
          }}
        >
          <Ionicons name="arrow-back" size={26} color={dark ? '#FFF' : '#000'} />
        </Pressable>
      ) : (
        <View style={{ width: 26 }} />
      )}
      <Text style={[styles.headerTitle, { color: dark ? '#FFF' : '#000' }]}>{title}</Text>
      <View style={{ width: 26 }} />
    </View>
  );

  const BookRow = ({ name }: { name: string }) => (
    <Pressable
      style={[styles.row, { backgroundColor: dark ? '#1C1C1E' : '#FFF' }]}
      onPress={() => {
        setBook(name);
        setScreen('chapters');
      }}
    >
      <Ionicons name="book-outline" size={24} color={dark ? '#FFF' : '#000'} />
      <Text style={[styles.rowText, { color: dark ? '#FFF' : '#000' }]}>{name}</Text>
    </Pressable>
  );

  // Function to detect and jump to book/chapter references in verse text
  const handleReferencePress = (ref: string) => {
    const [refBook, refChapter] = ref.split(' ');
    if (BOOKS.find(b => b.name === refBook)) {
      setBook(refBook);
      setChapter(Number(refChapter));
      setScreen('verses');
    }
  };

  if (screen === 'books') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: dark ? '#000' : '#F4F4F4' }]}>
        <Header title="Bible" />
        <View style={styles.searchWrap}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search books"
            placeholderTextColor={dark ? '#AAA' : '#666'}
            style={[styles.search, { color: dark ? '#FFF' : '#000', backgroundColor: dark ? '#1C1C1E' : '#FFF' }]}
          />
        </View>

        <View style={[styles.filters, { justifyContent: 'center' }]}>
          {['ALL', 'OT', 'NT'].map(f => (
            <Pressable
              key={f}
              onPress={() => setFilter(f as any)}
              style={[styles.filter, { borderColor: dark ? '#FFF' : '#000', opacity: filter === f ? 1 : 0.4 }]}
            >
              <Text style={{ color: dark ? '#FFF' : '#000' }}>
                {f === 'ALL' ? 'All' : f === 'OT' ? 'Old Testament' : 'New Testament'}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={[styles.filters, { justifyContent: 'center' }]}>
          <Pressable onPress={() => setSort('CHRON')}>
            <Text style={{ color: dark ? '#FFF' : '#000', opacity: sort === 'CHRON' ? 1 : 0.4 }}>Chronological</Text>
          </Pressable>
          <Pressable onPress={() => setSort('ALPHA')}>
            <Text style={{ color: dark ? '#FFF' : '#000', opacity: sort === 'ALPHA' ? 1 : 0.4 }}>Alphabetical</Text>
          </Pressable>
        </View>

        <ScrollView>
          <Text style={[styles.section, { color: dark ? '#FFF' : '#000' }]}>All Books</Text>
          {filteredBooks.map(b => (
            <BookRow key={b.name} name={b.name} />
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (screen === 'chapters' && book) {
    return (
      <SafeAreaView {...pan.panHandlers} style={[styles.container, { backgroundColor: dark ? '#000' : '#F4F4F4' }]}>
        <Header title={book} canBack />
        <FlatList
          data={Array.from({ length: 50 }, (_, i) => i + 1)}
          numColumns={4}
          contentContainerStyle={styles.chapterGrid}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                setChapter(item);
                setTargetVerse(undefined);
                setScreen('verses');
              }}
              style={[styles.chapter, { backgroundColor: dark ? '#1C1C1E' : '#FFF' }]}
            >
              <Text style={{ color: dark ? '#FFF' : '#000', fontSize: 20, fontWeight: '600' }}>{item}</Text>
            </Pressable>
          )}
        />
      </SafeAreaView>
    );
  }

  // Verse screen
  return (
    <SafeAreaView {...pan.panHandlers} style={[styles.container, { backgroundColor: dark ? '#000' : '#F4F4F4' }]}>
      <Header title={`${book} ${chapter}`} canBack />

      <ScrollView ref={verseScrollRef} contentContainerStyle={{ padding: 16 }}>
        {verses.map((v, i) => {
          const verseText = String(v.verse || '');
          return (
            <View
              key={i}
              style={[
                styles.verseCard,
                { backgroundColor: dark ? '#1C1C1E' : '#FFF' },
              ]}
            >
              <Pressable
                onPress={() => {
                  if (v.reference_note) {
                    setNote(v.reference_note);
                    setNoteVisible(true);
                  }
                }}
                style={{ marginBottom: 8 }}
              >
                <Text
                  style={{ color: dark ? '#FFF' : '#000', fontSize: 18, lineHeight: 28 }}
                >
                  {verseText.split(' ').map((word, idx) => {
                    // Detect references like "Genesis 1"
                    const match = word.match(/^(Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation) ?(\d+)?$/);
                    if (match && match[2]) {
                      return (
                        <Text
                          key={idx}
                          style={{ color: '#007AFF' }}
                          onPress={() => handleReferencePress(`${match[1]} ${match[2]}`)}
                        >
                          {word + ' '}
                        </Text>
                      );
                    }
                    return word + ' ';
                  })}
                </Text>
              </Pressable>

              {/* Icons at bottom center */}
              <View style={styles.iconRow}>
                <Pressable onPress={() => Share.share({ message: verseText })}>
                  <Ionicons name="copy-outline" size={24} color={dark ? '#FFF' : '#000'} />
                </Pressable>
                {v.video_link?.length ? (
                  <Pressable
                    onPress={async () => {
                      const url = v.video_link[0];
                      try {
                        const canOpen = await Linking.canOpenURL(url);
                        if (canOpen) await Linking.openURL(url);
                        else Alert.alert('Error', 'Unable to open URL');
                      } catch {
                        Alert.alert('Error', 'Unable to open URL');
                      }
                    }}
                  >
                    <Ionicons name="logo-youtube" size={24} color={dark ? '#FFF' : '#000'} />
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={noteVisible} transparent animationType="slide">
        <View style={styles.sheetOverlay}>
          <View style={[styles.sheet, { backgroundColor: dark ? '#1C1C1E' : '#FFF' }]}>
            <Pressable onPress={() => setNoteVisible(false)}>
              <Text style={{ color: dark ? '#FFF' : '#000', textAlign: 'right', marginBottom: 12 }}>Done</Text>
            </Pressable>
            <ScrollView>
              <Text style={{ color: dark ? '#FFF' : '#000', fontSize: 18, lineHeight: 28 }}>{note}</Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 22, fontWeight: '700' },

  searchWrap: { margin: 16 },
  search: { padding: 16, borderRadius: 14, fontSize: 18 },

  filters: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  filter: { paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1, borderRadius: 24 },

  section: { marginTop: 24, marginLeft: 16, fontSize: 20, fontWeight: '700' },

  row: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 14, padding: 22, borderRadius: 16, gap: 16 },
  rowText: { fontSize: 18 },

  chapterGrid: { padding: 16, alignItems: 'center' },
  chapter: { width: 70, height: 70, margin: 8, borderRadius: 16, alignItems: 'center', justifyContent: 'center', padding: 6 },

  verseCard: { borderRadius: 16, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6 },

  iconRow: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 8 },

  sheetOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { maxHeight: '80%', padding: 20, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
});
