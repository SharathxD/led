"use client"

import { useEffect, useRef, useState } from "react"
import { View, StyleSheet, TextInput, Text, TouchableOpacity, ScrollView, Dimensions, StatusBar } from "react-native"

export default function LEDScrollerApp() {
  // State management
  const [text, setText] = useState("Hello World 🎉")
  const [textColor, setTextColor] = useState("#00ff00")
  const [backgroundColor, setBackgroundColor] = useState("#000000")
  const [speed, setSpeed] = useState(5)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showTextColorPicker, setShowTextColorPicker] = useState(false)
  const [showBgColorPicker, setShowBgColorPicker] = useState(false)

  // Animation refs
  const scrollXRef = useRef(0)
  const animationRef = useRef(null)
  const [, setTrigger] = useState(0)

  const windowWidth = Dimensions.get("window").width
  const windowHeight = Dimensions.get("window").height
  const isLandscape = windowWidth > 600

  // Canvas dimensions
  const canvasWidth = isFullscreen ? windowWidth : 800
  const canvasHeight = isFullscreen ? windowHeight : 200
  const fontSize = isFullscreen ? 200 : 80
  const ledPixelSize = isFullscreen ? 15 : 8
  const scrollSpeed = (speed / 10) * 14 + 2

  // Animation effect
  useEffect(() => {
    let scrollX = canvasWidth

    const animate = () => {
      scrollX -= scrollSpeed
      const textWidth = text.length * (fontSize * 0.6)
      if (scrollX < -textWidth - 50) {
        scrollX = canvasWidth
      }

      scrollXRef.current = scrollX
      setTrigger((prev) => prev + 1)
      animationRef.current = setTimeout(animate, 1000 / 60)
    }

    animate()
    return () => {
      if (animationRef.current) clearTimeout(animationRef.current)
    }
  }, [text, textColor, backgroundColor, speed, isFullscreen, canvasWidth, fontSize, scrollSpeed])

  const renderCanvas = () => {
    const ledPixels = Array.from({
      length: Math.ceil(canvasWidth / ledPixelSize) * Math.ceil(canvasHeight / ledPixelSize),
    }).map((_, i) => (
      <View
        key={i}
        style={{
          width: ledPixelSize - 2,
          height: ledPixelSize - 2,
          backgroundColor: "#ffffff",
          margin: 1,
        }}
      />
    ))

    return (
      <View
        style={[
          styles.canvasContainer,
          {
            width: canvasWidth,
            height: canvasHeight,
            backgroundColor: backgroundColor,
          },
          isFullscreen && styles.fullscreenCanvas,
        ]}
      >
        {/* LED Pixel Grid Background */}
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              flexDirection: "row",
              flexWrap: "wrap",
              opacity: 0.05,
            },
          ]}
        >
          {ledPixels}
        </View>

        {/* Scrolling Text */}
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              justifyContent: "center",
              overflow: "hidden",
            },
          ]}
        >
          <Text
            style={[
              styles.scrollText,
              {
                fontSize: fontSize,
                color: textColor,
                left: scrollXRef.current,
                textShadowColor: textColor,
                textShadowOffset: { width: 0, height: 0 },
                textShadowRadius: 20,
              },
            ]}
          >
            {text}
          </Text>
        </View>
      </View>
    )
  }

  if (isFullscreen) {
    return (
      <View style={styles.fullscreenContainer}>
        <StatusBar hidden={true} />
        {renderCanvas()}
        <TouchableOpacity style={styles.exitButton} onPress={() => setIsFullscreen(false)}>
          <Text style={styles.exitButtonText}>EXIT</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0e27" />

      <ScrollView
        style={[styles.controlPanel, !isLandscape && styles.fullWidth]}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Header */}
        <Text style={styles.title}>LED SCROLLER</Text>

        {/* Text Input Section */}
        <View style={styles.section}>
          <Text style={styles.label}>Message Text</Text>
          <TextInput
            style={styles.textInput}
            value={text}
            onChangeText={(value) => setText(value.slice(0, 50))}
            placeholder="Enter your message..."
            placeholderTextColor="#666666"
            maxLength={50}
          />
          <Text style={styles.charCount}>{text.length}/50 characters</Text>
        </View>

        {/* Text Color Picker */}
        <View style={styles.section}>
          <Text style={styles.label}>Text Color</Text>
          <TouchableOpacity
            style={[styles.colorBox, { backgroundColor: textColor }]}
            onPress={() => setShowTextColorPicker(!showTextColorPicker)}
          >
            <Text style={styles.colorBoxText}>{textColor.toUpperCase()}</Text>
          </TouchableOpacity>

          {showTextColorPicker && (
            <View style={styles.gradientPickerContainer}>
              <ScrollView horizontal style={styles.gradientBar}>
                {[
                  "#ff0000",
                  "#ff7f00",
                  "#ffff00",
                  "#00ff00",
                  "#0000ff",
                  "#4b0082",
                  "#9400d3",
                  "#ff1493",
                  "#00ffff",
                  "#ff69b4",
                  "#32cd32",
                  "#ffa500",
                ].map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.gradientColor,
                      {
                        backgroundColor: color,
                        borderWidth: textColor === color ? 3 : 1,
                        borderColor: textColor === color ? "#ffffff" : color,
                      },
                    ]}
                    onPress={() => setTextColor(color)}
                  />
                ))}
              </ScrollView>
              <TextInput
                style={styles.hexInput}
                value={textColor}
                onChangeText={setTextColor}
                placeholder="#000000"
                placeholderTextColor="#999999"
              />
            </View>
          )}
        </View>

        {/* Background Color Picker */}
        <View style={styles.section}>
          <Text style={styles.label}>Background Color</Text>
          <TouchableOpacity
            style={[styles.colorBox, { backgroundColor: backgroundColor }]}
            onPress={() => setShowBgColorPicker(!showBgColorPicker)}
          >
            <Text style={[styles.colorBoxText, { color: "#ffffff" }]}>{backgroundColor.toUpperCase()}</Text>
          </TouchableOpacity>

          {showBgColorPicker && (
            <View style={styles.gradientPickerContainer}>
              <ScrollView horizontal style={styles.gradientBar}>
                {[
                  "#000000",
                  "#1a1a1a",
                  "#333333",
                  "#555555",
                  "#0a0e27",
                  "#1a0033",
                  "#330000",
                  "#003300",
                  "#1a3a3a",
                  "#2a2a4a",
                  "#1f1f1f",
                  "#0d0d0d",
                ].map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.gradientColor,
                      {
                        backgroundColor: color,
                        borderWidth: backgroundColor === color ? 3 : 1,
                        borderColor: backgroundColor === color ? "#00ff00" : color,
                      },
                    ]}
                    onPress={() => setBackgroundColor(color)}
                  />
                ))}
              </ScrollView>
              <TextInput
                style={styles.hexInput}
                value={backgroundColor}
                onChangeText={setBackgroundColor}
                placeholder="#000000"
                placeholderTextColor="#999999"
              />
            </View>
          )}
        </View>

        {/* Speed Control Section */}
        <View style={[styles.section, styles.speedSection]}>
          <Text style={styles.label}>Animation Speed</Text>
          <View style={styles.speedContainer}>
            <Text style={styles.speedValue}>{speed}</Text>
            <View style={styles.speedSliderTrack}>
              <View style={[styles.speedSliderFill, { width: `${(speed / 10) * 100}%` }]} />
            </View>
          </View>
          <View style={styles.speedButtons}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
              <TouchableOpacity
                key={num}
                style={[styles.speedButton, speed === num && styles.speedButtonActive]}
                onPress={() => setSpeed(num)}
              >
                <Text style={[styles.speedButtonText, speed === num && styles.speedButtonTextActive]}>{num}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.speedHint}>Slow ← → Fast</Text>
        </View>

        {/* Start Button */}
        <TouchableOpacity style={styles.startButton} onPress={() => setIsFullscreen(true)} activeOpacity={0.8}>
          <Text style={styles.startButtonText}>START DISPLAY</Text>
        </TouchableOpacity>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.infoText}>💡 Tip: Use emoji in your message for extra flair!</Text>
        </View>
      </ScrollView>

      {/* Preview Section */}
      <View style={[styles.previewSection, !isLandscape && { marginTop: 16 }]}>
        {renderCanvas()}
        <Text style={styles.livePreviewLabel}>Live Preview</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#0a0e27",
    padding: 16,
    gap: 16,
  },
  fullWidth: {
    width: "100%",
  },
  controlPanel: {
    backgroundColor: "#0f1428",
    borderWidth: 2,
    borderColor: "#00ff00",
    borderRadius: 8,
    padding: 24,
    flex: 0.5,
  },
  contentContainer: {
    paddingBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#00ff00",
    marginBottom: 24,
    letterSpacing: 2,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#00ffff",
    marginBottom: 12,
  },
  textInput: {
    backgroundColor: "#1a1f3a",
    borderWidth: 2,
    borderColor: "#00ff00",
    borderRadius: 6,
    padding: 12,
    color: "#ffffff",
    fontSize: 16,
    fontFamily: "monospace",
  },
  charCount: {
    fontSize: 12,
    color: "#666666",
    marginTop: 8,
  },
  colorBox: {
    height: 60,
    borderWidth: 2,
    borderColor: "#00ff00",
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  colorBoxText: {
    fontWeight: "bold",
    fontSize: 14,
    fontFamily: "monospace",
  },
  gradientPickerContainer: {
    marginTop: 12,
    gap: 8,
  },
  gradientBar: {
    flexDirection: "row",
    backgroundColor: "#1a1f3a",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#00ff00",
    padding: 8,
  },
  gradientColor: {
    width: 50,
    height: 50,
    borderRadius: 6,
    marginRight: 8,
  },
  hexInput: {
    backgroundColor: "#1a1f3a",
    borderWidth: 1,
    borderColor: "#00ff00",
    borderRadius: 6,
    padding: 12,
    color: "#ffffff",
    fontSize: 14,
    fontFamily: "monospace",
  },
  speedSection: {
    borderTopWidth: 1,
    borderTopColor: "#00ff00",
    paddingTop: 24,
  },
  speedContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 12,
  },
  speedValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#00ff00",
    fontFamily: "monospace",
    minWidth: 40,
    textAlign: "center",
  },
  speedSliderTrack: {
    flex: 1,
    height: 8,
    backgroundColor: "#333333",
    borderRadius: 4,
    overflow: "hidden",
  },
  speedSliderFill: {
    height: "100%",
    backgroundColor: "#00ff00",
  },
  speedButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  speedButton: {
    width: "18%",
    paddingVertical: 6,
    backgroundColor: "#1a1f3a",
    borderWidth: 1,
    borderColor: "#00ff00",
    borderRadius: 4,
    alignItems: "center",
  },
  speedButtonActive: {
    backgroundColor: "#00ff00",
  },
  speedButtonText: {
    color: "#00ff00",
    fontWeight: "bold",
    fontSize: 12,
  },
  speedButtonTextActive: {
    color: "#000000",
  },
  speedHint: {
    fontSize: 12,
    color: "#666666",
    marginTop: 12,
    textAlign: "center",
  },
  startButton: {
    backgroundColor: "#00ff00",
    paddingVertical: 16,
    borderRadius: 6,
    marginTop: 24,
    alignItems: "center",
  },
  startButtonText: {
    color: "#000000",
    fontWeight: "bold",
    fontSize: 16,
    letterSpacing: 1.5,
  },
  infoSection: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#00ff00",
  },
  infoText: {
    fontSize: 12,
    color: "#666666",
    fontFamily: "monospace",
    lineHeight: 18,
  },
  previewSection: {
    flex: 0.5,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  livePreviewLabel: {
    textAlign: "center",
    fontSize: 12,
    color: "#00ffff",
    opacity: 0.7,
  },
  canvasContainer: {
    borderWidth: 4,
    borderColor: "#00ff00",
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#000000",
  },
  fullscreenCanvas: {
    borderWidth: 0,
    borderRadius: 0,
    flex: 1,
  },
  fullscreenContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000000",
  },
  scrollText: {
    fontFamily: "monospace",
    fontWeight: "bold",
    whiteSpace: "nowrap",
  },
  exitButton: {
    position: "absolute",
    top: 16,
    right: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: "#00ff00",
    borderRadius: 8,
    zIndex: 10,
  },
  exitButtonText: {
    color: "#000000",
    fontWeight: "bold",
    fontSize: 16,
  },
})
