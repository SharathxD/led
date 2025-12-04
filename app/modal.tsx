import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Animated,
  StyleSheet,
  useWindowDimensions,
  SafeAreaView,
  StatusBar,
  Keyboard,
  TouchableWithoutFeedback,
  ActivityIndicator,
  Modal
} from "react-native";
import Slider from "@react-native-community/slider";
import * as ScreenOrientation from "expo-screen-orientation";
import { Ionicons } from "@expo/vector-icons";
import { useFonts, VT323_400Regular } from "@expo-google-fonts/vt323";
import { LinearGradient } from 'expo-linear-gradient';

// --- Helper: Convert Hue (0-360) to Hex/String ---
const getHSL = (h, s = 100, l = 50) => `hsl(${h}, ${s}%, ${l}%)`;

// --- Reusable Marquee Component ---
const MarqueeText = ({ 
  text, 
  speed, 
  color, 
  fontSize, 
  height, 
  isRunning, 
  width // Container width 
}) => {
  const translate = useRef(new Animated.Value(0)).current;
  const [textWidth, setTextWidth] = useState(0);

  // Reset animation when text, speed, or running state changes
  useEffect(() => {
    if (isRunning && textWidth > 0) {
      startScroll();
    } else {
      translate.setValue(width); // Reset to start
      translate.stopAnimation();
    }
  }, [isRunning, text, speed, textWidth, width]);

  const startScroll = () => {
    translate.setValue(width); // Start off-screen right
    
    // ✨ REVISED SPEED CALCULATION for a generally faster pace
    // Low multiplier (0.08) means high speed value results in a short duration (fast).
    const pixelSpeed = 10 - (speed * 0.08); // 10 (slowest) down to 2 (fastest)
    const totalDistance = width + textWidth;
    const duration = totalDistance * pixelSpeed * 5; // The *5 factor keeps the base speed fast

    Animated.loop(
      Animated.timing(translate, {
        toValue: -textWidth, // End when text is fully off-screen left
        duration: duration,
        useNativeDriver: true,
      })
    ).start();
  };

  return (
    <View style={{ width: width, height: height, overflow: 'hidden', justifyContent: 'center' }}>
      <Animated.Text
        onLayout={(e) => setTextWidth(e.nativeEvent.layout.width)}
        style={{
          fontFamily: 'VT323_400Regular',
          fontSize: fontSize,
          color: color,
          textShadowColor: color,
          textShadowRadius: fontSize / 3, // Proportional glow
          transform: [{ translateX: translate }],
          position: 'absolute',
          top: (height - fontSize) / 2, 
          paddingHorizontal: 20 
        }}
      >
        {text}
      </Animated.Text>
    </View>
  );
};

// --- Color Picker Component ---
const ColorPicker = ({ label, hue, setHue }) => {
  const currentColor = getHSL(hue);

  return (
    <View style={styles.section}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <Text style={styles.label}>{label}</Text>
        <View style={[styles.colorPreview, { backgroundColor: currentColor, borderColor: label.includes('TEXT') ? currentColor : '#FFF' }]} />
      </View>
      
      <View style={styles.gradientContainer}>
        <LinearGradient
          colors={['red', 'yellow', 'green', 'cyan', 'blue', 'magenta', 'red']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <Slider
          style={{ width: '105%', height: 40, marginLeft: '-2.5%' }}
          minimumValue={0}
          maximumValue={360}
          value={hue}
          onValueChange={setHue}
          minimumTrackTintColor="transparent"
          maximumTrackTintColor="transparent"
          thumbTintColor="#FFF"
        />
      </View>
    </View>
  );
};

export default function LEDBanner() {
  const [fontsLoaded] = useFonts({ VT323_400Regular });
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  // --- State ---
  const [text, setText] = useState("SCROLL ME");
  const [speed, setSpeed] = useState(65); // ✨ SET TO MEDIUM DEFAULT
  const [textHue, setTextHue] = useState(120); 
  const [bgHue, setBgHue] = useState(0);      
  const [isBgBlack, setIsBgBlack] = useState(true); 
  const [running, setRunning] = useState(false);

  // Derived Colors
  const textColor = getHSL(textHue, 100, 50);
  const bgColor = isBgBlack ? "#000000" : getHSL(bgHue, 50, 10); 

  const handleStart = async () => {
    await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    setRunning(true);
  };

  const handleStop = async () => {
    await ScreenOrientation.unlockAsync();
    setRunning(false);
  };

  if (!fontsLoaded) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#39FF14" />
      </View>
    );
  }

  // --- RUNNING MODE ---
  if (running) {
    return (
      <View style={[styles.container, { backgroundColor: bgColor }]}>
        <StatusBar hidden />
        <MarqueeText 
          text={text} 
          speed={speed} 
          color={textColor} 
          fontSize={windowHeight * 0.8}
          height={windowHeight}
          width={windowWidth} 
          isRunning={true}
        />
        
        {/* Scanline Overlay */}
        <View style={styles.scanlines} pointerEvents="none" />

        <TouchableOpacity style={styles.closeButton} onPress={handleStop}>
          <Ionicons name="close-circle" size={40} color="rgba(255,255,255,0.3)" />
        </TouchableOpacity>
      </View>
    );
  }

  // --- SETTINGS MODE ---
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        
        <View style={styles.content}>
          <Text style={styles.headerTitle}>PIXEL STUDIO</Text>

          {/* Live Preview Box */}
          <View style={[styles.previewBox, { backgroundColor: bgColor }]}>
             <MarqueeText 
                text={text || "TYPE TEXT"} 
                speed={speed} 
                color={textColor} 
                fontSize={60} 
                height={100}
                width={windowWidth - 48}
                isRunning={true}
              />
          </View>

          {/* Controls */}
          <View style={styles.controlsArea}>
            
            {/* Input */}
            <View style={styles.section}>
              <Text style={styles.label}>MESSAGE</Text>
              <TextInput
                value={text}
                onChangeText={setText}
                style={styles.input}
                placeholder="ENTER TEXT"
                placeholderTextColor="#555"
              />
            </View>

            {/* Speed */}
            <View style={styles.section}>
              <View style={{flexDirection:'row', justifyContent:'space-between'}}>
                <Text style={styles.label}>SPEED</Text>
                <Text style={styles.valueLabel}>{Math.round(speed)}%</Text>
              </View>
              <Slider
                style={{width: '100%', height: 40}}
                minimumValue={1}
                maximumValue={100}
                value={speed}
                onValueChange={setSpeed}
                minimumTrackTintColor={textColor}
                maximumTrackTintColor="#333"
                thumbTintColor="#FFF"
              />
            </View>

            {/* Text Color Picker */}
            <ColorPicker label="TEXT COLOR" hue={textHue} setHue={setTextHue} />

            {/* Background Color Picker */}
            <View style={styles.section}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={styles.label}>BACKGROUND</Text>
                
                {/* Toggle for Pure Black */}
                <TouchableOpacity 
                  onPress={() => setIsBgBlack(!isBgBlack)}
                  style={[styles.toggleBtn, isBgBlack ? styles.toggleActive : null]}
                >
                  <Text style={{color: '#fff', fontSize: 10, fontFamily:'VT323_400Regular'}}>
                    {isBgBlack ? "USE COLOR" : "USE BLACK"}
                  </Text>
                </TouchableOpacity>
              </View>

              {!isBgBlack && (
                 <ColorPicker label="BG TINT" hue={bgHue} setHue={setBgHue} />
              )}
            </View>

          </View>

          <View style={{flex: 1}} />

          <TouchableOpacity onPress={handleStart} style={[styles.startBtn, { shadowColor: textColor }]}>
            <Text style={styles.startBtnText}>GO LIVE</Text>
            <Ionicons name="play" size={24} color="#FFF" style={{marginLeft: 10}} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  loader: {
    flex:1, 
    backgroundColor: '#000', 
    justifyContent:'center', 
    alignItems:'center'
  },
  content: {
    flex: 1,
    padding: 24,
  },
  headerTitle: {
    fontFamily: 'VT323_400Regular',
    fontSize: 32,
    color: "#666",
    textAlign: 'center',
    marginBottom: 20,
    letterSpacing: 4
  },
  // Preview
  previewBox: {
    height: 100,
    borderRadius: 8,
    marginBottom: 25,
    borderWidth: 2,
    borderColor: "#333",
    overflow: 'hidden', 
    justifyContent: 'center',
    borderStyle: 'dashed'
  },
  // Controls
  controlsArea: {
    flex: 1,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    color: "#888",
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 8,
    letterSpacing: 1,
  },
  valueLabel: {
    color: "#FFF",
    fontFamily: 'VT323_400Regular',
    fontSize: 18
  },
  input: {
    backgroundColor: "#1E1E1E",
    fontFamily: 'VT323_400Regular',
    color: "#FFF",
    padding: 12,
    borderRadius: 6,
    fontSize: 24,
    borderWidth: 1,
    borderColor: "#333",
  },
  // Color Picker
  gradientContainer: {
    height: 30,
    borderRadius: 15,
    overflow: 'hidden',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#333'
  },
  colorPreview: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1
  },
  toggleBtn: {
    backgroundColor: '#333',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 5
  },
  toggleActive: {
    backgroundColor: '#0055FF'
  },
  // Start Button
  startBtn: {
    backgroundColor: "#111",
    paddingVertical: 16,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: '#333',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    marginBottom: 10
  },
  startBtnText: {
    color: "#FFF",
    fontFamily: 'VT323_400Regular',
    fontSize: 32,
    letterSpacing: 2,
  },
  // Running Mode
  scanlines: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0)',
    zIndex: 10,
    borderWidth: 0,
  },
  closeButton: {
    position: "absolute",
    top: 20,
    right: 20,
    zIndex: 100,
  }
});