import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';

/** The signature animated signal/audio-bar motif reused across the app (§12). */
export function SignalBars({ count = 5, color = '#fff' }: { count?: number; color?: string }) {
  const bars = useRef(Array.from({ length: count }, () => new Animated.Value(0.3))).current;

  useEffect(() => {
    const loops = bars.map((v, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, { toValue: 1, duration: 500 + i * 120, useNativeDriver: false }),
          Animated.timing(v, { toValue: 0.3, duration: 500 + i * 120, useNativeDriver: false }),
        ]),
      ),
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [bars]);

  return (
    <View className="flex-row items-end gap-1" style={{ height: 24 }}>
      {bars.map((v, i) => (
        <Animated.View
          key={i}
          style={{
            width: 4,
            borderRadius: 2,
            backgroundColor: color,
            height: v.interpolate({ inputRange: [0, 1], outputRange: [6, 24] }),
          }}
        />
      ))}
    </View>
  );
}
