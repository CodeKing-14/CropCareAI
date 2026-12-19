import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
  type NumberProp,
} from 'react-native-svg';
import { shadows } from '../theme/theme';

interface HeroIllustrationProps {
  width?: NumberProp;
  height?: NumberProp;
}

export default function HeroIllustration({
  width = '100%',
  height = 220,
}: HeroIllustrationProps) {
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -7,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim]);

  return (
    <Animated.View
      style={[
        styles.container,
        shadows.soft,
        { transform: [{ translateY: floatAnim }] },
      ]}
    >
      <View style={styles.svgWrap}>
        <Svg width={width} height={height} viewBox="0 0 640 480" fill="none">
          <Defs>
            <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#e8f5e9" />
              <Stop offset="100%" stopColor="#c8e6c9" />
            </LinearGradient>
            <LinearGradient id="field" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#66bb6a" />
              <Stop offset="100%" stopColor="#2e7d32" />
            </LinearGradient>
            <LinearGradient id="sun" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#fff176" />
              <Stop offset="100%" stopColor="#ffb300" />
            </LinearGradient>
          </Defs>

          <Rect width="640" height="480" rx="32" fill="url(#sky)" />
          <Circle cx="520" cy="90" r="52" fill="url(#sun)" opacity={0.95} />
          <Ellipse cx="320" cy="420" rx="360" ry="80" fill="#81c784" opacity={0.35} />
          <Path d="M0 320 Q160 260 320 300 T640 290 L640 480 L0 480 Z" fill="url(#field)" />
          <Path
            d="M120 310 C140 220 180 180 200 120 C205 170 220 210 240 250 C250 200 270 160 290 110 C300 170 320 220 340 280 C360 230 390 190 420 140 C430 200 450 250 470 310 Z"
            fill="#388e3c"
          />
          <Path
            d="M380 300 C400 230 430 190 450 130 C460 180 475 220 490 260 C505 210 530 170 560 120 C565 180 575 230 585 300 Z"
            fill="#43a047"
          />
          <G transform="translate(260, 180)">
            <Ellipse cx="60" cy="150" rx="18" ry="90" fill="#5d4037" />
            <Circle cx="60" cy="70" r="70" fill="#4caf50" />
            <Circle cx="30" cy="55" r="42" fill="#66bb6a" />
            <Circle cx="95" cy="60" r="38" fill="#81c784" />
            <Circle cx="60" cy="35" r="35" fill="#a5d6a7" />
          </G>
          <G transform="translate(80, 260)">
            <Rect x="0" y="40" width="120" height="70" rx="8" fill="#8d6e63" />
            <Path d="M10 40 L60 0 L110 40 Z" fill="#795548" />
            <Rect x="45" y="70" width="30" height="40" rx="4" fill="#6d4c41" />
          </G>
          <G transform="translate(480, 250)">
            <Ellipse cx="30" cy="80" rx="8" ry="40" fill="#558b2f" transform="rotate(-15 30 80)" />
            <Ellipse cx="55" cy="75" rx="8" ry="45" fill="#689f38" transform="rotate(10 55 75)" />
            <Ellipse cx="80" cy="78" rx="8" ry="42" fill="#7cb342" transform="rotate(-8 80 78)" />
            <Path d="M20 85 Q55 55 90 85" stroke="#33691e" strokeWidth={4} fill="none" />
          </G>
          <SvgText x="32" y="56" fontSize="28" fontWeight="700" fill="#1b5e20">
            CropCare AI
          </SvgText>
        </Svg>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#e8f5e9',
  },
  svgWrap: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
