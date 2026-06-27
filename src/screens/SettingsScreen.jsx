import React from 'react';
import { ScrollView, View, Text, TouchableOpacity, Switch, StyleSheet, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings, FONT_SIZES } from '../context/SettingsContext';
import CrossBackground from '../components/CrossBackground';

const FONT_OPTIONS = [
  { key: 'small', label: 'Small' },
  { key: 'medium', label: 'Medium' },
  { key: 'large', label: 'Large' },
];

export default function SettingsScreen() {
  const { darkMode, toggleDarkMode, fontSizeKey, changeFontSize, colors } = useSettings();

  const handleReportTypo = () => {
    Linking.openURL('mailto:hymnbook.feedback@gmail.com?subject=HymnBook%20Typo%20Report');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <CrossBackground />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.pageTitle, { color: colors.text }]}>Settings</Text>

        {/* Appearance */}
        <Text style={[styles.sectionTitle, { color: colors.accent }]}>APPEARANCE</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Ionicons name={darkMode ? 'moon' : 'sunny'} size={22} color={colors.accent} />
              <Text style={[styles.rowLabel, { color: colors.text }]}>Dark Mode</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: '#ccc', true: colors.accent }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.fontRow}>
            <View style={styles.rowLeft}>
              <Ionicons name="text" size={22} color={colors.accent} />
              <Text style={[styles.rowLabel, { color: colors.text }]}>Font Size</Text>
            </View>
          </View>
          <View style={styles.fontOptions}>
            {FONT_OPTIONS.map((opt) => {
              const active = fontSizeKey === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  style={[
                    styles.fontBtn,
                    { borderColor: colors.border },
                    active && { backgroundColor: colors.accent, borderColor: colors.accent },
                  ]}
                  onPress={() => changeFontSize(opt.key)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.fontBtnText, { color: active ? '#FFF' : colors.text }]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* About */}
        <Text style={[styles.sectionTitle, { color: colors.accent }]}>ABOUT</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.aboutText, { color: colors.text }]}>
            HymnBook is a free, offline Christian hymn library. All hymns included are in the
            public domain (published before January 1, 1928) and sourced from verified databases.
          </Text>
          <Text style={[styles.aboutText, { color: colors.secondary, marginTop: 8 }]}>
            No user data is collected. No internet connection is required after installation.
            All preferences are stored locally on your device.
          </Text>
        </View>

        {/* Report Typo */}
        <TouchableOpacity
          style={[styles.card, styles.linkRow, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={handleReportTypo}
          activeOpacity={0.7}
        >
          <Ionicons name="mail-outline" size={20} color={colors.accent} />
          <Text style={[styles.rowLabel, { color: colors.text }]}>Report a Typo</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.secondary} style={{ marginLeft: 'auto' }} />
        </TouchableOpacity>

        {/* Version */}
        <View style={styles.versionBlock}>
          <Text style={[styles.versionText, { color: colors.secondary }]}>HymnBook v1.0.0</Text>
          <Text style={[styles.versionText, { color: colors.secondary }]}>Made with ♥ for the Church</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 40 },
  pageTitle: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5, marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 8, marginLeft: 4 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowLabel: { fontSize: 16, fontWeight: '500' },
  divider: { height: 1, marginVertical: 14 },
  fontRow: { marginBottom: 12 },
  fontOptions: { flexDirection: 'row', gap: 10 },
  fontBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  fontBtnText: { fontWeight: '600', fontSize: 14 },
  aboutText: { fontSize: 14, lineHeight: 21 },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  versionBlock: { alignItems: 'center', marginTop: 16 },
  versionText: { fontSize: 12, marginTop: 4 },
});
