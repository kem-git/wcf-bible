import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Linking,
    Modal,
    Pressable, SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    useColorScheme,
    View
} from 'react-native';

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
  const dark = useColorScheme() === 'dark';

  const [activeTab, setActiveTab] = useState<'Events' | 'News'>('Events');
  const [events, setEvents] = useState<EventType[]>([]);
  const [news, setNews] = useState<NewsType[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedItemId, setExpandedItemId] = useState<number | null>(null);
  const [imageCache, setImageCache] = useState<{ [key: string]: string }>({});
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<EventType | NewsType | null>(null);

  // Fetch events & news
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventsRes, newsRes] = await Promise.all([
          axios.get('https://wcflondonapp.com/wcf/event_utility/get_events_details'),
          axios.get('https://wcflondonapp.com/wcf/event_utility/get_news_details')
        ]);
        setEvents(eventsRes.data.Events || []);
        setNews(newsRes.data.News || []);
      } catch (e) {
        console.log('Error fetching events/news:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Fetch images
  useEffect(() => {
    const fetchImage = async (imageName: string) => {
      if (imageCache[imageName]) return;
      try {
        const res = await axios.get(
          `https://wcflondonapp.com/wcf/event_utility/get_image_details?image_name=${imageName}`,
          { responseType: 'arraybuffer' }
        );
        const bytes = new Uint8Array(res.data);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64 = `data:image/jpeg;base64,${btoa(binary)}`;
        setImageCache(prev => ({ ...prev, [imageName]: base64 }));
      } catch (e) {
        console.log('Error fetching image', imageName, e);
      }
    };
    [...events, ...news].forEach(item => {
      if (item.Image) fetchImage(item.Image);
    });
  }, [events, news]);

  const openModal = (item: EventType | NewsType) => {
    setSelectedItem(item);
    setModalVisible(true);
  };

  const openLink = async (url: string) => {
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) await Linking.openURL(url);
      else Alert.alert('Cannot open link', url);
    } catch {
      Alert.alert('Error', 'Unable to open link');
    }
  };

  const renderCard = (item: EventType | NewsType, isEvent: boolean) => {
    const id = isEvent ? item["Event Id"] : item["News Id"];
    const isExpanded = expandedItemId === id;
    const imageUri = item.Image ? imageCache[item.Image] : null;
    const title = item.Title;
    const description = isEvent ? (item as EventType).Description : (item as NewsType).news_dtls;
    const location = isEvent ? (item as EventType).Location : (item as NewsType).location;
    const dateTime = isEvent ? `${(item as EventType).Date} | ${(item as EventType).Time}` : '';
    const videoLink = item["Video Link Available"] && item["Video Link"] ? item["Video Link"] : null;
    const registrationLink = isEvent && (item as EventType)["Registration Required"] && (item as EventType)["Registration Link"];

    return (
      <Pressable
        key={id}
        style={[styles.card, { backgroundColor: dark ? '#1C1C1E' : '#F4F4F4' }]}
        onPress={() => { 
          setExpandedItemId(isExpanded ? null : id);
          openModal(item);
        }}
      >
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.cardImage} resizeMode="cover" />
        ) : (
          <View style={[styles.cardImage, { justifyContent: 'center', alignItems: 'center' }]}>
            <ActivityIndicator color={dark ? '#FFF' : '#000'} />
          </View>
        )}

        <View style={{ padding: 12 }}>
          <Text style={[styles.cardTitle, { color: dark ? '#FFF' : '#000' }]}>{title}</Text>
          {isEvent && <Text style={[styles.cardSub, { color: dark ? '#CCC' : '#555' }]}>{dateTime}</Text>}
          {isExpanded && (
            <>
              {location && <Text style={[styles.cardSub, { color: dark ? '#CCC' : '#555' }]}>{location}</Text>}
              <Text style={[styles.cardDesc, { color: dark ? '#DDD' : '#333', marginTop: 8 }]}>{description}</Text>
              {videoLink && (
                <Pressable onPress={() => openLink(videoLink)} style={{ marginTop: 8, flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="logo-youtube" size={20} color="red" />
                  <Text style={{ marginLeft: 4, color: dark ? '#FFF' : '#000' }}>Watch Video</Text>
                </Pressable>
              )}
              {registrationLink && (
                <Pressable
                  onPress={() => openLink(registrationLink)}
                  style={{ marginTop: 8, padding: 8, backgroundColor: dark ? '#444' : '#DDD', borderRadius: 8, alignItems: 'center' }}
                >
                  <Text style={{ color: dark ? '#FFF' : '#000', fontWeight: '700' }}>Register</Text>
                </Pressable>
              )}
            </>
          )}
        </View>
      </Pressable>
    );
  };

  if (loading) return <ActivityIndicator style={{ flex: 1, justifyContent: 'center' }} size="large" color={dark ? '#FFF' : '#000'} />;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: dark ? '#000' : '#FFF' }]}>
      {/* Beautiful Tabs */}
      <View style={[styles.tabHeader, { borderColor: dark ? '#444' : '#DDD' }]}>
        {['Events', 'News'].map(tab => (
          <Pressable
            key={tab}
            onPress={() => setActiveTab(tab as any)}
            style={[styles.tabBtn, activeTab === tab && { borderBottomColor: dark ? '#FFF' : '#000' }]}
          >
            <Text style={[styles.tabText, { color: dark ? '#AAA' : '#555' }, activeTab === tab && { color: dark ? '#FFF' : '#000', fontWeight: '700' }]}>
              {tab}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {(activeTab === 'Events' ? events : news).map(item => renderCard(item, activeTab === 'Events'))}
      </ScrollView>

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: dark ? '#1C1C1E' : '#FFF' }]}>
            <Pressable onPress={() => setModalVisible(false)}>
              <Text style={{ textAlign: 'right', color: dark ? '#FFF' : '#000', marginBottom: 12 }}>Close</Text>
            </Pressable>

            {selectedItem?.Image && imageCache[selectedItem.Image] && (
              <Image source={{ uri: imageCache[selectedItem.Image] }} style={styles.modalImage} resizeMode="cover" />
            )}

            <ScrollView style={{ marginTop: 8 }}>
              <Text style={{ color: dark ? '#FFF' : '#000', fontSize: 20, fontWeight: '700', marginBottom: 8 }}>
                {selectedItem?.Title}
              </Text>

              {selectedItem && "Event Id" in selectedItem && (
                <>
                  <Text style={{ color: dark ? '#CCC' : '#555', marginBottom: 4 }}>
                    Location: {selectedItem.Location}, {selectedItem["Post Code"]}
                  </Text>
                  <Text style={{ color: dark ? '#CCC' : '#555', marginBottom: 4 }}>
                    Date & Time: {selectedItem.Date} {selectedItem.Time ? `- ${selectedItem.Time}` : ''}
                  </Text>
                  <Text style={{ color: dark ? '#CCC' : '#555', marginBottom: 8 }}>{selectedItem.Description}</Text>
                  {selectedItem["Registration Required"] && selectedItem["Registration Link"] && (
                    <Pressable
                      style={[styles.registerButton, { backgroundColor: '#007AFF' }]}
                      onPress={() => openLink(selectedItem["Registration Link"])}
                    >
                      <Text style={{ color: '#FFF', fontWeight: '700' }}>Register</Text>
                    </Pressable>
                  )}
                </>
              )}

              {selectedItem && "news_dtls" in selectedItem && (
                <Text style={{ color: dark ? '#CCC' : '#555', marginBottom: 4 }}>{selectedItem.news_dtls}</Text>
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
  tabHeader: { flexDirection: 'row', borderBottomWidth: 1 },
  tabBtn: { flex: 1, padding: 12, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabText: { fontSize: 16 },
  card: { borderRadius: 16, marginBottom: 16, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8 },
  cardImage: { width: '100%', height: 180 },
  cardTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  cardSub: { fontSize: 14, marginBottom: 4 },
  cardDesc: { fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { maxHeight: '90%', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16 },
  modalImage: { width: '100%', height: 200, borderRadius: 12, marginBottom: 12 },
  registerButton: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, alignItems: 'center', marginTop: 12 },
});
