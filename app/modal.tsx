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
  Play,
  X,
  Type,
  Zap,
  Palette,
  Sparkles,
  Monitor,
} from 'lucide-react-native';

/* ---------- utilities ---------- */

const isValidHex = (hex) => /^#([0-9A-Fa-f]{6})$/.test(hex);

/* ---------- app ---------- */

export default function App() {
  const { width, height } = useWindowDimensions();

  const [text, setText] = useState('NEON VIBES ⚡️');
  const [textColor, setTextColor] = useState('#00FF00');
  const [bgColor, setBgColor] = useState('#000000');
  const [speed, setSpeed] = useState(5);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isNeonGlow, setIsNeonGlow] = useState(true);

  const scrollAnim = useRef(new Animated.Value(0)).current;

  /* ---------- orientation ---------- */

  useEffect(() => {
    if (isFullscreen) {
      ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.LANDSCAPE
      );
    } else {
      ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.PORTRAIT
      );
    }

    return () => ScreenOrientation.unlockAsync();
  }, [isFullscreen]);

  /* ---------- animation ---------- */

  useEffect(() => {
    scrollAnim.setValue(0);
    const duration = (11 - speed) * 2000;

    const animation = Animated.loop(
      Animated.timing(scrollAnim, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    animation.start();
    return () => animation.stop();
  }, [speed, text, width]);

  const translateX = scrollAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [width, -width],
  });

  /* ---------- components ---------- */

  const ColorSection = ({ label, current, onSelect, presets, Icon }) => (
    <View style={styles.section}>
      <View style={styles.labelRow}>
        <View style={styles.labelGroup}>
          <Icon size={14} color="#737373" />
          <Text style={styles.labelText}>{label}</Text>
        </View>
        <Text style={styles.hexText}>{current}</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {presets.map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => onSelect(c)}
            style={[
              styles.colorCircle,
              { backgroundColor: c },
              current === c && styles.activeColorCircle,
            ]}
          />
        ))}
      </ScrollView>
    </View>
  );

  const HexPicker = ({ label, value, onChange }) => {
    const [local, setLocal] = useState(value);

    useEffect(() => setLocal(value), [value]);

    return (
      <View style={styles.section}>
        <View style={styles.labelRow}>
          <Text style={styles.labelText}>{label}</Text>
          <View
            style={[
              styles.hexPreview,
              { backgroundColor: isValidHex(local) ? local : '#000' },
            ]}
          />
        </View>

        <View style={styles.hexRow}>
          <TextInput
            value={local}
            onChangeText={(v) =>
              setLocal(v.startsWith('#') ? v.toUpperCase() : `#${v.toUpperCase()}`)
            }
            autoCapitalize="characters"
            maxLength={7}
            style={styles.hexInput}
          />

          <TouchableOpacity
            onPress={() => isValidHex(local) && onChange(local)}
            disabled={!isValidHex(local)}
            style={[
              styles.hexApply,
              !isValidHex(local) && { opacity: 0.4 },
            ]}
          >
            <Text style={styles.hexApplyText}>APPLY</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const Display = ({ fullscreen }) => (
    <View style={[styles.displayContainer, { backgroundColor: bgColor }]}>
      <Animated.View style={{ transform: [{ translateX }] }}>
        <Text
          style={[
            styles.scrollerText,
            {
              color: textColor,
              fontSize: fullscreen ? height * 0.3 : height * 0.08,
              textShadowColor: isNeonGlow ? textColor : 'transparent',
              textShadowRadius: isNeonGlow ? 15 : 0,
            },
          ]}
        >
          {text}
        </Text>
      </Animated.View>
    </View>
  );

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
          <X size={30} color="white" />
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
        <ScrollView contentContainerStyle={styles.panelContent}>
          <View style={styles.panelHeader}>
            <View style={styles.titleGroup}>
              <View style={styles.iconBox}>
                <Monitor size={20} color="#4ade80" />
              </View>
              <View>
                <Text style={styles.titleMain}>LED ENGINE</Text>
                <Text style={styles.titleSub}>MOBILE STUDIO</Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => setIsNeonGlow((v) => !v)}
              style={[
                styles.glowToggle,
                isNeonGlow && styles.glowToggleActive,
              ]}
            >
              <Sparkles
                size={20}
                color={isNeonGlow ? '#4ade80' : '#737373'}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <View style={styles.labelGroup}>
              <Type size={14} color="#737373" />
              <Text style={styles.labelText}>TEXT CONTENT</Text>
            </View>
            <TextInput
              style={styles.input}
              value={text}
              onChangeText={(v) => setText(v.toUpperCase())}
              placeholder="MESSAGE..."
              placeholderTextColor="#404040"
            />
          </View>

          <View style={styles.section}>
            <View style={styles.labelRow}>
              <View style={styles.labelGroup}>
                <Zap size={14} color="#737373" />
                <Text style={styles.labelText}>MOTION FREQUENCY</Text>
              </View>
              <Text style={styles.speedValue}>{speed.toFixed(1)} Hz</Text>
            </View>
            <Slider
              minimumValue={1}
              maximumValue={10}
              value={speed}
              onValueChange={setSpeed}
              minimumTrackTintColor="#22c55e"
              maximumTrackTintColor="#262626"
              thumbTintColor="#ffffff"
            />
          </View>

          <ColorSection
            label="CHROMA FILTER"
            Icon={Palette}
            current={textColor}
            onSelect={setTextColor}
            presets={[
              '#00FF00',
              '#FF2D55',
              '#007AFF',
              '#FFCC00',
              '#FFFFFF',
              '#BD00FF',
              '#00F5FF',
            ]}
          />

          <HexPicker
            label="TEXT COLOR HEX"
            value={textColor}
            onChange={setTextColor}
          />

          <ColorSection
            label="PANEL CORE"
            Icon={Palette}
            current={bgColor}
            onSelect={setBgColor}
            presets={[
              '#000000',
              '#0A0A0A',
              '#0D0D14',
              '#1A1A2E',
              '#121212',
            ]}
          />

          <HexPicker
            label="BACKGROUND HEX"
            value={bgColor}
            onChange={setBgColor}
          />

          <TouchableOpacity
            onPress={() => setIsFullscreen(true)}
            style={styles.primaryButton}
          >
            <Play size={20} color="black" />
            <Text style={styles.buttonText}>ENTER FULLSCREEN</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

/* ---------- styles ---------- */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  header: { height: '30%' },
  displayContainer: { flex: 1, justifyContent: 'center', overflow: 'hidden' },
  scrollerText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '900',
    fontStyle: 'italic',
  },
  panel: {
    flex: 1,
    backgroundColor: '#0c0c0c',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    marginTop: -30,
    paddingTop: 20,
  },
  panelContent: { padding: 25, paddingBottom: 50 },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  titleGroup: { flexDirection: 'row', alignItems: 'center' },
  iconBox: {
    padding: 10,
    backgroundColor: 'rgba(34,197,94,0.1)',
    borderRadius: 12,
    marginRight: 15,
  },
  titleMain: { color: 'white', fontWeight: '900', fontSize: 18 },
  titleSub: {
    color: '#737373',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  glowToggle: { padding: 10, borderRadius: 12, backgroundColor: '#262626' },
  glowToggleActive: {
    backgroundColor: 'rgba(34,197,94,0.2)',
    borderColor: '#22c55e',
    borderWidth: 1,
  },
  section: { marginBottom: 25 },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  labelGroup: { flexDirection: 'row', alignItems: 'center' },
  labelText: {
    color: '#737373',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
  },
  hexText: { color: '#525252', fontSize: 12 },
  input: {
    backgroundColor: '#171717',
    borderRadius: 15,
    padding: 18,
    color: 'white',
    fontSize: 18,
    fontFamily: 'monospace',
  },
  speedValue: { color: '#4ade80', fontSize: 20, fontWeight: '900' },
  colorCircle: {
    width: 45,
    height: 45,
    borderRadius: 23,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activeColorCircle: {
    borderColor: 'white',
    transform: [{ scale: 1.1 }],
  },
  hexRow: { flexDirection: 'row', alignItems: 'center' },
  hexInput: {
    flex: 1,
    backgroundColor: '#171717',
    borderRadius: 12,
    padding: 14,
    color: 'white',
    fontSize: 16,
    fontFamily: 'monospace',
  },
  hexApply: {
    marginLeft: 10,
    backgroundColor: '#22c55e',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 12,
  },
  hexApplyText: {
    color: 'black',
    fontWeight: '900',
    letterSpacing: 1,
  },
  hexPreview: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#333',
  },
  primaryButton: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'black',
    fontWeight: '900',
    marginLeft: 10,
    letterSpacing: 1,
  },
  fullscreenContainer: { flex: 1, backgroundColor: 'black' },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 30,
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 30,
  },
});
