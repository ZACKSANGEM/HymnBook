import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../context/SettingsContext';
import { getSermonById } from '../data/sermonUtils';
import FontSizeControl from '../components/FontSizeControl';

export default function SermonDetailScreen({ route }) {
  const { sermonId } = route.params;
  const sermon = getSermonById(sermonId);
  const { colors, fontSize } = useSettings();
  const [activeTab, setActiveTab] = useState('outline'); // 'outline', 'audio', 'video'

  if (!sermon) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
        <Text style={{ color: colors.text, textAlign: 'center', marginTop: 40 }}>
          Sermon not found.
        </Text>
      </SafeAreaView>
    );
  }

  const renderOutline = () => {
    return (
      <View style={styles.tabContent}>
        {sermon.outline.map((section, index) => (
          <View key={index} style={styles.sectionContainer}>
            <Text style={[styles.sectionHeading, { color: colors.text, fontSize: fontSize.title * 0.8 }]}>
              {section.heading}
            </Text>
            {section.points.map((point, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <Text style={[styles.bulletPoint, { color: colors.accent, fontSize: fontSize.body }]}>•</Text>
                <Text style={[styles.pointText, { color: colors.text, fontSize: fontSize.body }]}>{point}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  };

  const renderAudio = () => {
    return (
      <View style={styles.tabContentCenter}>
        <Ionicons name="musical-notes-outline" size={60} color={colors.secondary} style={styles.placeholderIcon} />
        <Text style={[styles.placeholderText, { color: colors.secondary, fontSize: fontSize.body }]}>
          Audio version of this sermon will be available soon.
        </Text>
        <TouchableOpacity style={[styles.playButton, { backgroundColor: colors.accent }]}>
          <Ionicons name="play" size={24} color="#FFF" />
          <Text style={styles.playButtonText}>Play Audio Placeholder</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderVideo = () => {
    return (
      <View style={styles.tabContentCenter}>
        <Ionicons name="videocam-outline" size={60} color={colors.secondary} style={styles.placeholderIcon} />
        <Text style={[styles.placeholderText, { color: colors.secondary, fontSize: fontSize.body }]}>
          Video version of this sermon will be available soon.
        </Text>
        <TouchableOpacity style={[styles.playButton, { backgroundColor: colors.accent }]}>
          <Ionicons name="play-circle" size={24} color="#FFF" />
          <Text style={styles.playButtonText}>Watch Video Placeholder</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Title block */}
        <View style={styles.titleBlock}>
          <Text style={[styles.categoryBadge, { color: colors.accent }]}>
            {sermon.category.toUpperCase()}
          </Text>
          <Text style={[styles.sermonTitle, { color: colors.text, fontSize: fontSize.title }]}>
            {sermon.title}
          </Text>
          <Text style={[styles.meta, { color: colors.secondary }]}>
            By {sermon.speaker} | {sermon.scripture}
          </Text>
        </View>

        {/* Controls row */}
        <View style={[styles.controls, { borderColor: colors.border }]}>
          <FontSizeControl />
        </View>

        {/* Custom Tabs */}
        <View style={[styles.tabBar, { borderBottomColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'outline' && { borderBottomColor: colors.accent }]}
            onPress={() => setActiveTab('outline')}
          >
            <Ionicons name="list-outline" size={20} color={activeTab === 'outline' ? colors.accent : colors.secondary} />
            <Text style={[styles.tabText, { color: activeTab === 'outline' ? colors.accent : colors.secondary }]}>Outline</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'audio' && { borderBottomColor: colors.accent }]}
            onPress={() => setActiveTab('audio')}
          >
            <Ionicons name="headset-outline" size={20} color={activeTab === 'audio' ? colors.accent : colors.secondary} />
            <Text style={[styles.tabText, { color: activeTab === 'audio' ? colors.accent : colors.secondary }]}>Audio</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'video' && { borderBottomColor: colors.accent }]}
            onPress={() => setActiveTab('video')}
          >
            <Ionicons name="videocam-outline" size={20} color={activeTab === 'video' ? colors.accent : colors.secondary} />
            <Text style={[styles.tabText, { color: activeTab === 'video' ? colors.accent : colors.secondary }]}>Video</Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        {activeTab === 'outline' && renderOutline()}
        {activeTab === 'audio' && renderAudio()}
        {activeTab === 'video' && renderVideo()}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  titleBlock: { marginBottom: 18 },
  categoryBadge: { fontSize: 12, fontWeight: '700', marginBottom: 6, letterSpacing: 0.5 },
  sermonTitle: { fontWeight: '800', letterSpacing: -0.3, marginBottom: 8 },
  meta: { fontSize: 14, fontStyle: 'italic' },
  controls: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 14,
    marginBottom: 16,
  },
  
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: 20,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    gap: 6,
  },
  tabText: {
    fontWeight: '600',
    fontSize: 14,
  },
  
  tabContent: {
    paddingTop: 10,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionHeading: {
    fontWeight: '700',
    marginBottom: 12,
    textDecorationLine: 'underline',
  },
  bulletRow: {
    flexDirection: 'row',
    marginBottom: 10,
    paddingLeft: 8,
  },
  bulletPoint: {
    marginRight: 8,
    fontWeight: '800',
  },
  pointText: {
    flex: 1,
    lineHeight: 24,
  },
  
  tabContentCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    paddingBottom: 20,
  },
  placeholderIcon: {
    marginBottom: 16,
  },
  placeholderText: {
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  playButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 16,
  },
});
