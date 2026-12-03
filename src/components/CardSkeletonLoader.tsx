import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';

interface CardSkeletonLoaderProps {
  variant?: 'job-card' | 'stop-card' | 'details' | 'stats' | 'checklist' | 'simple';
  count?: number;
  style?: ViewStyle;
}

export const CardSkeletonLoader: React.FC<CardSkeletonLoaderProps> = ({
  variant = 'job-card',
  count = 1,
  style,
}) => {
  const pulseAnim = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.85,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    return () => pulse.stop();
  }, [pulseAnim]);

  const renderSingleSkeleton = (key: number) => {
    switch (variant) {
      case 'stop-card':
        return (
          <View
            key={key}
            style={[styles.cardContainer, styles.shadowStyle, style]}
            className="bg-white rounded-2xl p-4 mb-3 border border-slate-100">
            {/* Header row: title and badge */}
            <View className="flex-row items-center justify-between mb-3">
              <Animated.View
                style={[{ opacity: pulseAnim }]}
                className="w-28 h-5 bg-slate-200 rounded-lg"
              />
              <Animated.View
                style={[{ opacity: pulseAnim }]}
                className="w-16 h-5 bg-slate-200 rounded-full"
              />
            </View>

            {/* Subtitle / items */}
            <Animated.View
              style={[{ opacity: pulseAnim }]}
              className="w-48 h-3.5 bg-slate-200 rounded mb-2"
            />
            <Animated.View
              style={[{ opacity: pulseAnim }]}
              className="w-32 h-3.5 bg-slate-200 rounded mb-4"
            />

            {/* Bottom action row */}
            <View className="flex-row items-center justify-between pt-2 border-t border-slate-100">
              <Animated.View
                style={[{ opacity: pulseAnim }]}
                className="w-24 h-8 bg-slate-200 rounded-xl"
              />
              <Animated.View
                style={[{ opacity: pulseAnim }]}
                className="w-24 h-8 bg-emerald-100 rounded-xl"
              />
            </View>
          </View>
        );

      case 'details':
        return (
          <View
            key={key}
            style={[styles.cardContainer, styles.shadowStyle, style]}
            className="bg-white rounded-2xl p-4 mb-3 border border-slate-100">
            {/* Big banner / map placeholder */}
            <Animated.View
              style={[{ opacity: pulseAnim }]}
              className="w-full h-36 bg-slate-200 rounded-xl mb-4"
            />

            {/* Key-value rows */}
            <View className="space-y-3">
              <View className="flex-row justify-between">
                <Animated.View
                  style={[{ opacity: pulseAnim }]}
                  className="w-24 h-4 bg-slate-200 rounded"
                />
                <Animated.View
                  style={[{ opacity: pulseAnim }]}
                  className="w-32 h-4 bg-slate-200 rounded"
                />
              </View>
              <View className="flex-row justify-between mt-2">
                <Animated.View
                  style={[{ opacity: pulseAnim }]}
                  className="w-28 h-4 bg-slate-200 rounded"
                />
                <Animated.View
                  style={[{ opacity: pulseAnim }]}
                  className="w-20 h-4 bg-slate-200 rounded"
                />
              </View>
              <View className="flex-row justify-between mt-2">
                <Animated.View
                  style={[{ opacity: pulseAnim }]}
                  className="w-36 h-4 bg-slate-200 rounded"
                />
                <Animated.View
                  style={[{ opacity: pulseAnim }]}
                  className="w-24 h-4 bg-emerald-100 rounded"
                />
              </View>
            </View>
          </View>
        );

      case 'checklist':
        return (
          <View
            key={key}
            style={[styles.cardContainer, styles.shadowStyle, style]}
            className="bg-white rounded-2xl p-4 mb-3 border border-slate-100">
            {[1, 2, 3].map(i => (
              <View
                key={i}
                className="flex-row items-center justify-between py-3 border-b border-slate-100 last:border-b-0">
                <View className="flex-row items-center flex-1">
                  <Animated.View
                    style={[{ opacity: pulseAnim }]}
                    className="w-10 h-10 rounded-xl bg-slate-200 mr-3"
                  />
                  <View className="flex-1">
                    <Animated.View
                      style={[{ opacity: pulseAnim }]}
                      className="w-36 h-4 bg-slate-200 rounded mb-1.5"
                    />
                    <Animated.View
                      style={[{ opacity: pulseAnim }]}
                      className="w-20 h-3 bg-slate-200 rounded"
                    />
                  </View>
                </View>
                <Animated.View
                  style={[{ opacity: pulseAnim }]}
                  className="w-6 h-6 rounded-full bg-slate-200"
                />
              </View>
            ))}
          </View>
        );

      case 'stats':
        return (
          <View
            key={key}
            style={[styles.cardContainer, styles.shadowStyle, style]}
            className="bg-white rounded-2xl p-4 mb-3 border border-slate-100">
            <View className="flex-row justify-around">
              <View className="items-center flex-1">
                <Animated.View
                  style={[{ opacity: pulseAnim }]}
                  className="w-16 h-6 bg-slate-200 rounded mb-2"
                />
                <Animated.View
                  style={[{ opacity: pulseAnim }]}
                  className="w-20 h-3 bg-slate-200 rounded"
                />
              </View>
              <View className="w-[1px] h-10 bg-slate-200" />
              <View className="items-center flex-1">
                <Animated.View
                  style={[{ opacity: pulseAnim }]}
                  className="w-16 h-6 bg-slate-200 rounded mb-2"
                />
                <Animated.View
                  style={[{ opacity: pulseAnim }]}
                  className="w-20 h-3 bg-slate-200 rounded"
                />
              </View>
            </View>
          </View>
        );

      case 'job-card':
      default:
        return (
          <View
            key={key}
            style={[styles.cardContainer, styles.shadowStyle, style]}
            className="bg-white rounded-2xl p-4 mb-3 border border-slate-100">
            {/* Top row */}
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <Animated.View
                  style={[{ opacity: pulseAnim }]}
                  className="w-10 h-10 rounded-xl bg-slate-200 mr-3"
                />
                <View>
                  <Animated.View
                    style={[{ opacity: pulseAnim }]}
                    className="w-32 h-4 bg-slate-200 rounded mb-1"
                  />
                  <Animated.View
                    style={[{ opacity: pulseAnim }]}
                    className="w-20 h-3 bg-slate-200 rounded"
                  />
                </View>
              </View>
              <Animated.View
                style={[{ opacity: pulseAnim }]}
                className="w-14 h-5 bg-emerald-100 rounded-full"
              />
            </View>

            {/* Address bar */}
            <Animated.View
              style={[{ opacity: pulseAnim }]}
              className="w-full h-3.5 bg-slate-200 rounded mb-2"
            />
            <Animated.View
              style={[{ opacity: pulseAnim }]}
              className="w-3/4 h-3.5 bg-slate-200 rounded mb-3"
            />

            {/* Bottom button */}
            <Animated.View
              style={[{ opacity: pulseAnim }]}
              className="w-full h-10 bg-slate-200 rounded-xl"
            />
          </View>
        );
    }
  };

  return (
    <View className="w-full">
      {Array.from({ length: count }).map((_, idx) => renderSingleSkeleton(idx))}
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FFFFFF',
  },
  shadowStyle: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
});

export default CardSkeletonLoader;
