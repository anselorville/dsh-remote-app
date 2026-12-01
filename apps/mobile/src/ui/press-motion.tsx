import { useRef } from 'react'
import { Animated } from 'react-native'
import * as Haptics from 'expo-haptics'
import { useReduceMotion } from './use-reduce-motion'

export type PressHaptic = 'none' | 'selection' | 'light' | 'medium'

/**
 * Physical press response: the control sinks under the finger with a firm
 * spring and settles back with a little weight, instead of only flashing its
 * fill. Reduced motion keeps the haptic and drops the travel.
 */
export function usePressMotion(depth = 0.94, haptic: PressHaptic = 'none') {
  const reduceMotion = useReduceMotion()
  const scale = useRef(new Animated.Value(1)).current
  const onPressIn = () => {
    if (haptic !== 'none') firePressHaptic(haptic)
    if (reduceMotion) return
    Animated.spring(scale, { toValue: depth, stiffness: 520, damping: 32, mass: 0.8, useNativeDriver: true }).start()
  }
  const onPressOut = () => {
    if (reduceMotion) return
    Animated.spring(scale, { toValue: 1, stiffness: 300, damping: 24, mass: 0.9, useNativeDriver: true }).start()
  }
  return { scale, onPressIn, onPressOut, style: { transform: [{ scale }] } }
}

export function firePressHaptic(kind: PressHaptic) {
  const run = kind === 'selection'
    ? Haptics.selectionAsync()
    : kind === 'light'
      ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
      : kind === 'medium'
        ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
        : undefined
  void run?.catch(() => undefined)
}
