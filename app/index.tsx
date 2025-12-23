import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Animated,
  Easing,
  SafeAreaView,
  StatusBar,
  Platform,
  useWindowDimensions,
} from 'react-native';
import Slider from '@react-native-community/slider';
import * as ScreenOrientation from 'expo-screen-orientation';
import {
  X,
  Zap,
  Sparkles,
  Maximize2,
  Layout,
  Type,
} from 'lucide-react-native';

/* ---------- presets ---------- */

const PRESETS = [
  { name: 'CYBERPUNK', textH: 320, bgH: 240, bgL: 5, text: 'NEON NIGHTS' },
  { name: 'MATRIX', textH: 120, bgH: 120, bgL: 2, text: 'FOLLOW THE RABBIT' },
  { name: 'VAPORWAVE', textH: 190, bgH: 300, bgL: 10, text: 'AESTHETIC DREAM' },
  { name: 'LAVA', textH: 20, bgH: 0, bgL: 5, text: 'WARNING HOT ZONE' },
  { name: 'ICE', textH: 180, bgH: 210, bgL: 8, text: 'SUB ZERO MODE' },
  { name: 'RETRO', textH: 45, bgH: 30, bgL: 6, text: 'GAME OVER INSERT COIN' },
  { name: 'ULTRAVIOLET', textH: 270, bgH: 260, bgL: 4, text: 'SPECTRUM SIGNAL' },
  { name: 'SIGNAL', textH: 0, bgH: 0, bgL: 3, text: 'EMERGENCY BROADCAST' },
  { name: 'AQUA', textH: 190, bgH: 200, bgL: 6, text: 'DEEP FLOW CURRENT' },
];

export default function App() {
  const { width, height } = useWindowDimensions();

  const [text, setText] = useState('LUMINA ENGINE');
  const [textHue, setTextHue] = useState(180);
  const [bgHue, setBgHue] = useState(0);
  const [bgLightness, setBgLightness] = useState(0);
  const [speed, setSpeed] = useState(5);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isNeonGlow, setIsNeonGlow] = useState(true);
  const [textWidth, setTextWidth] = useState(0);

  const textColor = `hsl(${textHue},100%,50%)`;
  const bgColor = `hsl(${bgHue},100%,${bgLightness}%)`;

  const scrollAnim = useRef(new Animated.Value(0)).current;

  /* ---------- orientation ---------- */

  useEffect(() => {
    ScreenOrientation.lockAsync(
      isFullscreen
        ? ScreenOrientation.OrientationLock.LANDSCAPE
        : ScreenOrientation.OrientationLock.PORTRAIT
    );
    return () => ScreenOrientation.unlockAsync();
  }, [isFullscreen]);

  /* ---------- animation ---------- */

  useEffect(() => {
    if (!textWidth) return;

    scrollAnim.setValue(0);
    const duration = (11 - speed) * 1500;

    const loop = Animated.loop(
      Animated.timing(scrollAnim, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    loop.start();
    return () => loop.stop();
  }, [speed, text, width, textWidth]);

  const applyPreset = (p) => {
    setTextHue(p.textH);
    setBgHue(p.bgH);
    setBgLightness(p.bgL);
    setText(p.text);
  };

  /* ---------- display ---------- */

const Display = ({ fullscreen }) => {
  const containerWidth = width * 3; // guaranteed runway

  const translateX = scrollAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [width, -containerWidth],
  });

  return (
    <View style={[styles.displayContainer, { backgroundColor: bgColor }]}>
      <Animated.View
        style={{
          width: containerWidth,
          transform: [{ translateX }],
        }}
      >
        <View style={{ flexDirection: 'row' }}>
          <Text
            numberOfLines={1}
            allowFontScaling={false}
            onLayout={(e) => setTextWidth(e.nativeEvent.layout.width)}
            style={[
              styles.scrollerText,
              {
                color: textColor,
                fontSize: fullscreen ? height * 0.35 : height * 0.1,
                textShadowColor: isNeonGlow ? textColor : 'transparent',
                textShadowRadius: isNeonGlow ? 25 : 0,
              },
            ]}
          >
            {text}
          </Text>

          {/* spacer prevents snap */}
          <View style={{ width: 120 }} />
        </View>
      </Animated.View>
    </View>
  );
};


  /* ---------- fullscreen ---------- */

  if (isFullscreen) {
    return (
      <View style={styles.fullscreenContainer}>
        <StatusBar hidden />
        <Display fullscreen />
        <TouchableOpacity
          onPress={() => setIsFullscreen(false)}
          style={styles.closeButton}
        >
          <X size={28} color="white" />
        </TouchableOpacity>
      </View>
    );
  }

  /* ---------- normal ---------- */

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Display fullscreen={false} />
      </View>

      <View style={styles.panel}>
        <View style={styles.dragHandle} />

        <ScrollView contentContainerStyle={styles.panelContent} showsVerticalScrollIndicator={false}>
          <View style={styles.panelHeader}>
            <View>
              <Text style={styles.titleMain}>CHROMA</Text>
              <Text style={styles.titleSub}>VISUAL ENGINE</Text>
            </View>
            <TouchableOpacity
              onPress={() => setIsNeonGlow((v) => !v)}
              style={[styles.glowToggle, isNeonGlow && styles.glowToggleActive]}
            >
              <Sparkles size={20} color={isNeonGlow ? '#000' : '#404040'} />
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <View style={styles.labelGroup}>
              <Layout size={14} color="#4ade80" />
              <Text style={styles.labelText}>ENGINE PRESETS</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetScroll}>
              {PRESETS.map((p, i) => (
                <TouchableOpacity key={i} onPress={() => applyPreset(p)} style={styles.presetCard}>
                  <View style={[styles.presetPreview, { backgroundColor: `hsl(${p.bgH},100%,${p.bgL}%)` }]}>
                    <View style={[styles.presetIndicator, { backgroundColor: `hsl(${p.textH},100%,50%)` }]} />
                  </View>
                  <Text style={styles.presetName}>{p.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <View style={styles.labelGroup}>
              <Type size={14} color="#4ade80" />
              <Text style={styles.labelText}>BROADCAST CONTENT</Text>
            </View>
            <TextInput
              style={styles.input}
              value={text}
              onChangeText={(v) => setText(v.toUpperCase())}
              placeholder="ENTER TEXT..."
              placeholderTextColor="#262626"
            />
          </View>

          <View style={styles.section}>
            <View style={styles.labelRow}>
              <View style={styles.labelGroup}>
                <Zap size={14} color="#4ade80" />
                <Text style={styles.labelText}>VELOCITY</Text>
              </View>
              <Text style={styles.valueText}>{speed.toFixed(0)}</Text>
            </View>
            <Slider
              minimumValue={1}
              maximumValue={10}
              value={speed}
              onValueChange={setSpeed}
              minimumTrackTintColor="#4ade80"
              maximumTrackTintColor="#1A1A1A"
              thumbTintColor="#fff"
            />
          </View>

          <TouchableOpacity
            onPress={() => setIsFullscreen(true)}
            style={styles.launchBtn}
            activeOpacity={0.9}
          >
            <Text style={styles.launchText}>START FULLSCREEN</Text>
            <Maximize2 size={18} color="black" />
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

/* ---------- styles ---------- */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
header: {
  height: '35%',
  justifyContent: 'center',
  overflow: 'hidden',
},

displayContainer: {
  flex: 1,
  justifyContent: 'center',
  overflow: 'hidden',
},


  scrollerText: {
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: -1,
    flexShrink: 0,
    includeFontPadding: false,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },

  panel: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderWidth: 1,
    borderColor: '#1A1A1A',
  },

  dragHandle: {
    width: 36,
    height: 4,
    backgroundColor: '#1A1A1A',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
  },

  panelContent: { padding: 24, paddingBottom: 60 },

  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },

  titleMain: { color: 'white', fontWeight: '800', fontSize: 22, letterSpacing: 1 },
  titleSub: { color: '#404040', fontSize: 10, fontWeight: '700', letterSpacing: 3 },

  glowToggle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center',
  },

  glowToggleActive: { backgroundColor: '#4ade80' },

  section: { marginBottom: 32 },

  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  labelGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },

  labelText: {
    color: '#666',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },

  input: {
    backgroundColor: '#111',
    borderRadius: 16,
    padding: 18,
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
    borderWidth: 1,
    borderColor: '#1A1A1A',
  },

  valueText: { color: 'white', fontSize: 12, fontWeight: '700' },

  presetScroll: { marginTop: 12 },
  presetCard: { marginRight: 16, alignItems: 'center' },

  presetPreview: {
    width: 50,
    height: 50,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#222',
  },

  presetIndicator: { width: 20, height: 4, borderRadius: 2 },

  presetName: {
    color: '#444',
    fontSize: 8,
    fontWeight: '800',
    marginTop: 8,
  },

  launchBtn: {
    backgroundColor: '#fff',
    padding: 22,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
  },

  launchText: { color: 'black', fontWeight: '900', fontSize: 15 },

  fullscreenContainer: { flex: 1, backgroundColor: 'black' },

  closeButton: {
    position: 'absolute',
    top: 30,
    right: 30,
    width: 50,
    height: 50,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
