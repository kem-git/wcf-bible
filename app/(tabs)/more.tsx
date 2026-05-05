import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  PixelRatio,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext";

/* ---------- SCALING ---------- */
const fontScale = PixelRatio.getFontScale();
const getFontSize = (size: number) => size / fontScale;

const aboutData = {
  vision: {
    title: "Our Vision",
    content:
      "To build a family in Christ, proclaiming salvation through Jesus and making disciples.",
  },
  mission: {
    title: "Our Mission",
    content:
      "Our mission is to worship God joyfully and prioritize our relationship with Him. We strive to live by God's Word daily, serving with passion and love for others. We are committed to equipping and supporting leaders globally, empowering the Church to carry out Jesus' work, and impacting society by showing God's love. Ultimately, we aim to fulfill the Great Commission and pass revival to future generations.",
  },
  beliefs: {
    title: "We Believe In",
    content:
      "We believe in one God in three persons: Father, Son, and Holy Spirit. We affirm God's sovereignty in creation, redemption, and judgment. We hold the Old and New Testaments as the inspired Word of God. We believe all people are made in God's image but are corrupted by sin. Our faith rests on Jesus Christ's incarnation, atoning death, and resurrection, and justification by grace through faith in Him. We believe in Christ's reign and His essential role as the Savior, alongside the Holy Spirit's transformative work in empowering believers. We see the Church as the living body of Christ, called to worship Him and proclaim the gospel. Finally, we anticipate Christ's return to establish a new heaven and earth.",
  },
  aboutChurch: {
    title: "About the Church",
    content:
      "In 2003, Abraham and his family moved to the UK, joining Rayners Lane Baptist Church. He initiated the 'Neighbourhood Network,' uniting the local Asian community. In 2009, they founded World Christian Fellowship (WCF) with a mission to preach and disciple leaders. The church holds weekly worship services and small group meetings, and has established churches in Warrington, Phoenix, and Latvia.",
  },
};

type ModalItem = {
  title: string;
  sections: { heading?: string; body: string }[];
};

export default function MoreScreen() {
  const { isDark, toggleTheme } = useTheme(); // GLOBAL CONTEXT
  const insets = useSafeAreaInsets();

  const [modalVisible, setModalVisible] = useState(false);
  const [modalItem, setModalItem] = useState<ModalItem | null>(null);

  const theme = {
    bg: isDark ? "#141414" : "#F5F5F5",
    surface: isDark ? "#1E1E1E" : "#FFFFFF",
    textPrimary: isDark ? "#F2F2F2" : "#141414",
    textSecondary: isDark ? "#888888" : "#666666",
    border: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)",
  };

  const openModal = (item: ModalItem) => {
    setModalItem(item);
    setModalVisible(true);
  };

  const MenuItem = ({ title, icon, onPress, showSwitch = false }: any) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      disabled={showSwitch} // Switch handles its own interaction
      style={[
        styles.menuItem,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.menuLeft}>
        <View
          style={[
            styles.iconBg,
            { backgroundColor: isDark ? "#2C2C2E" : "#F0F0F0" },
          ]}
        >
          <Ionicons name={icon} size={18} color={theme.textPrimary} />
        </View>
        <Text style={[styles.menuText, { color: theme.textPrimary }]}>
          {title}
        </Text>
      </View>
      {showSwitch ? (
        <Switch
          value={isDark}
          onValueChange={toggleTheme} // TRIGGERS GLOBAL UPDATE
          trackColor={{ false: "#767577", true: "#34C759" }}
          ios_backgroundColor="#3e3e3e"
        />
      ) : (
        <Ionicons
          name="chevron-forward"
          size={16}
          color={theme.textSecondary}
        />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.container, { backgroundColor: theme.bg }]}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.textPrimary }]}>More</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Settings & Information
          </Text>
        </View>
        <View
          style={[
            styles.badge,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Ionicons
            name="ellipsis-horizontal"
            size={20}
            color={theme.textPrimary}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          PREFERENCES
        </Text>
        <MenuItem
          title="Dark Mode"
          icon={isDark ? "moon" : "sunny-outline"}
          showSwitch={true}
        />

        <Text
          style={[
            styles.sectionLabel,
            { color: theme.textSecondary, marginTop: 25 },
          ]}
        >
          CHURCH
        </Text>
        <MenuItem
          title="About Us"
          icon="information-circle-outline"
          onPress={() =>
            openModal({
              title: "About Us",
              sections: [
                {
                  heading: aboutData.vision.title,
                  body: aboutData.vision.content,
                },
                {
                  heading: aboutData.mission.title,
                  body: aboutData.mission.content,
                },
                { heading: "Our History", body: aboutData.aboutChurch.content },
              ],
            })
          }
        />
        <MenuItem
          title="Our Beliefs"
          icon="heart-outline"
          onPress={() =>
            openModal({
              title: "What We Believe",
              sections: [{ body: aboutData.beliefs.content }],
            })
          }
        />

        <Text
          style={[
            styles.sectionLabel,
            { color: theme.textSecondary, marginTop: 25 },
          ]}
        >
          SUPPORT
        </Text>
        <MenuItem title="Contact Us" icon="mail-outline" onPress={() => {}} />
        <MenuItem
          title="Privacy Policy"
          icon="shield-checkmark-outline"
          onPress={() => {}}
        />
      </ScrollView>

      {/* REFINED MODAL */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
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
            <View style={styles.modalHandle} />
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
              <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                {modalItem?.title}
              </Text>
              {modalItem?.sections.map((section, i) => (
                <View key={i} style={styles.sectionSpacing}>
                  {section.heading && (
                    <Text
                      style={[
                        styles.modalHeading,
                        { color: theme.textPrimary },
                      ]}
                    >
                      {section.heading}
                    </Text>
                  )}
                  <Text
                    style={[styles.modalBody, { color: theme.textSecondary }]}
                  >
                    {section.body}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  scrollContent: { paddingHorizontal: 20, paddingTop: 10 },
  sectionLabel: {
    fontSize: getFontSize(10),
    fontWeight: "700",
    marginBottom: 8,
    marginLeft: 5,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  menuLeft: { flexDirection: "row", alignItems: "center" },
  iconBg: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  menuText: { fontSize: getFontSize(14), fontWeight: "500" },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalContent: {
    maxHeight: "80%",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
  },
  modalHandle: {
    width: 35,
    height: 4,
    backgroundColor: "rgba(150,150,150,0.3)",
    alignSelf: "center",
    borderRadius: 2,
    marginBottom: 15,
  },
  closeBtn: { position: "absolute", top: 15, right: 20, zIndex: 10 },
  modalTitle: {
    fontSize: getFontSize(20),
    fontWeight: "800",
    marginBottom: 10,
  },
  sectionSpacing: { marginBottom: 18 },
  modalHeading: {
    fontSize: getFontSize(14),
    fontWeight: "700",
    marginBottom: 4,
  },
  modalBody: { fontSize: getFontSize(13), lineHeight: 20 },
});
