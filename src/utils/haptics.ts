/**
 * Haptic Feedback Utility
 * Wrapper around Expo Haptics for consistent feedback across the app
 */

import * as Haptics from 'expo-haptics';

export const haptics = {
  /**
   * Light impact feedback
   * Use for: Button presses, selections, minor interactions
   */
  light: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },

  /**
   * Medium impact feedback
   * Use for: Card swipes, tab switches, moderate interactions
   */
  medium: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  },

  /**
   * Heavy impact feedback
   * Use for: Important actions, deletions, significant changes
   */
  heavy: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  },

  /**
   * Selection feedback
   * Use for: Scrolling through pickers, adjusting sliders
   */
  selection: () => {
    Haptics.selectionAsync();
  },

  /**
   * Success notification
   * Use for: Successful actions, matches, sent messages
   */
  success: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },

  /**
   * Warning notification
   * Use for: Warnings, cautions, important notices
   */
  warning: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  },

  /**
   * Error notification
   * Use for: Errors, failures, blocked actions
   */
  error: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  },

  /**
   * Like action feedback
   * Combination of medium impact for tactile feel
   */
  like: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  },

  /**
   * Pass action feedback
   * Light impact for negative action
   */
  pass: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },

  /**
   * Match celebration feedback
   * Success notification for special moment
   */
  match: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },

  /**
   * Message sent feedback
   * Light impact for quick action
   */
  messageSent: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },
};
