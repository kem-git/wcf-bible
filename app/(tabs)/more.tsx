import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Modal,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    useColorScheme,
    View,
} from 'react-native';

// Data
const aboutData = {
  vision: {
    title: "Our Vision",
    content:
      "To build a family in Christ, proclaiming salvation through Jesus and making disciples.",
  },
  mission: {
    title: "Our Mission",
    content:
      "Our mission is to worship God joyfully and prioritize our relationship with Him. We strive to live by God’s Word daily, serving with passion and love for others. We are committed to equipping and supporting leaders globally, empowering the Church to carry out Jesus' work, and impacting society by showing God’s love. Ultimately, we aim to fulfill the Great Commission and pass revival to future generations.",
  },
  beliefs: {
    title: "We Believe In",
    content:
      "We believe in one God in three persons: Father, Son, and Holy Spirit. We affirm God's sovereignty in creation, redemption, and judgment. We hold the Old and New Testaments as the inspired Word of God. We believe all people are made in God's image but are corrupted by sin. Our faith rests on Jesus Christ's incarnation, atoning death, and resurrection, and justification by grace through faith in Him. We believe in Christ’s reign and His essential role as the Savior, alongside the Holy Spirit’s transformative work in empowering believers. We see the Church as the living body of Christ, called to worship Him and proclaim the gospel. Finally, we anticipate Christ’s return to establish a new heaven and earth.",
  },
  aboutChurch: {
    title: "About the Church",
    content:
      "In 2003, Abraham and his family moved to the UK, joining Rayners Lane Baptist Church. He initiated the 'Neighbourhood Network,' uniting the local Asian community. In 2009, they founded World Christian Fellowship (WCF) with a mission to preach and disciple leaders. The church holds weekly worship services and small group meetings, and has established churches in Warrington, Phoenix, and Latvia.",
  },
};

const contactData = {
  registeredAddress: {
    title: "Registered Address",
    address: [
      "World Tamil Christian Fellowship",
      "60 High Worple,",
      "Rayners Lane,",
      "Harrow, HA2 9SZ.",
    ],
  },
  hoursOfOperation: {
    title: "Hours in Operation",
    hours: "Mon – Fri: 09.00 AM – 06.30 PM",
  },
  emailAndPhone: {
    title: "Email",
    contacts: [{ email: "support@wcflondon.com" }],
  },
};

const privacyData = {
  privacyPolicy: {
    title: "Privacy Policy",
    introduction:
      "At WCF, we value your privacy and are committed to protecting your personal information. This privacy policy explains how we collect, use, and safeguard your data when you use our services and interact with our Bible app.",
    dataCollection: {
      title: "Data Collection",
      content:
        "We collect personal information such as your name, email address, and location when you sign up for our services or engage with our content. Additionally, we may collect anonymous usage data to improve your app experience.",
    },
    dataUsage: {
      title: "How We Use Your Data",
      content:
        "The information we collect is used to provide you with the best possible experience while using our app. This includes sending you updates, improving our content, and offering personalized features. We do not share your personal data with third parties except as required by law.",
    },
    dataProtection: {
      title: "Data Protection",
      content:
        "We take the protection of your data seriously and implement appropriate security measures to prevent unauthorized access, alteration, or destruction of your personal information.",
    },
    thirdPartyLinks: {
      title: "Third-Party Links",
      content:
        "Our app may contain links to third-party websites. We are not responsible for the privacy practices or content of these external sites. We encourage you to review their privacy policies before providing any personal information.",
    },
    userRights: {
      title: "Your Rights",
      content:
        "You have the right to access, update, or delete your personal information. If you wish to exercise any of these rights, please contact us at support@wcflondon.com",
    },
    contact: {
      title: "Contact Us",
      content:
        "If you have any questions about this privacy policy or how we handle your data, please reach out to us at support@wcflondon.com",
    },
  },
};

export default function More() {
  const dark = useColorScheme() === 'dark';
  const [modalVisible, setModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState<{ title: string; content: string }>({
    title: '',
    content: '',
  });

  const openModal = (title: string, content: string) => {
    setModalContent({ title, content });
    setModalVisible(true);
  };

  const Card = ({
    title,
    icon,
    onPress,
  }: {
    title: string;
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
  }) => (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: dark ? '#1C1C1E' : '#FFF' },
      ]}
    >
      <Ionicons name={icon} size={28} color={dark ? '#FFF' : '#000'} />
      <Text style={[styles.cardText, { color: dark ? '#FFF' : '#000' }]}>{title}</Text>
      <Ionicons name="chevron-forward" size={22} color={dark ? '#FFF' : '#000'} />
    </Pressable>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: dark ? '#000' : '#F4F4F4' }]}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* About Us */}
        <Card
          title="About Us"
          icon="people-outline"
          onPress={() => openModal('About Us', `${aboutData.vision.content}\n\n${aboutData.mission.content}\n\n${aboutData.aboutChurch.content}`)}
        />

        {/* Contact Us */}
        <Card
          title="Contact Us"
          icon="call-outline"
          onPress={() =>
            openModal(
              'Contact Us',
              `${contactData.registeredAddress.title}:\n${contactData.registeredAddress.address.join(
                '\n'
              )}\n\n${contactData.hoursOfOperation.title}: ${contactData.hoursOfOperation.hours}\n\n${contactData.emailAndPhone.title}: ${contactData.emailAndPhone.contacts
                .map(c => c.email)
                .join(', ')}`
            )
          }
        />

        {/* Privacy Policy */}
        <Card
          title="Privacy Policy"
          icon="document-text-outline"
          onPress={() =>
            openModal(
              'Privacy Policy',
              `${privacyData.privacyPolicy.introduction}\n\n${privacyData.privacyPolicy.dataCollection.title}: ${privacyData.privacyPolicy.dataCollection.content}\n\n${privacyData.privacyPolicy.dataUsage.title}: ${privacyData.privacyPolicy.dataUsage.content}\n\n${privacyData.privacyPolicy.dataProtection.title}: ${privacyData.privacyPolicy.dataProtection.content}`
            )
          }
        />
      </ScrollView>

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: dark ? '#1C1C1E' : '#FFF' }]}>
            <Pressable onPress={() => setModalVisible(false)}>
              <Text style={[styles.modalCloseText, { color: dark ? '#FFF' : '#000' }]}>
                Close
              </Text>
            </Pressable>
            <ScrollView>
              <Text style={[styles.modalTitle, { color: dark ? '#FFF' : '#000' }]}>
                {modalContent.title}
              </Text>
              <Text style={[styles.modalText, { color: dark ? '#FFF' : '#000' }]}>
                {modalContent.content}
              </Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  cardText: { fontSize: 18, fontWeight: '600', flex: 1, marginLeft: 12 },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContent: {
    maxHeight: '80%',
    padding: 20,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },
  modalCloseText: { textAlign: 'right', fontSize: 16, marginBottom: 12 },
  modalTitle: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  modalText: { fontSize: 16, lineHeight: 24 },
});
