import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/colors';
import { spacing, typography, borderRadius } from '@/constants/designSystem';

interface DistanceFilterProps {
  currentDistance: number;
  onDistanceChange: (distance: number) => void;
}

const DISTANCE_OPTIONS = [
  { value: 5, label: '5 km' },
  { value: 10, label: '10 km' },
  { value: 25, label: '25 km' },
  { value: 50, label: '50 km' },
  { value: 100, label: '100 km' },
  { value: 999999, label: 'Anywhere' },
];

export const DistanceFilter: React.FC<DistanceFilterProps> = ({
  currentDistance,
  onDistanceChange,
}) => {
  const [modalVisible, setModalVisible] = useState(false);

  const getCurrentLabel = () => {
    const option = DISTANCE_OPTIONS.find(opt => opt.value === currentDistance);
    return option?.label || '25 km';
  };

  const handleSelect = (distance: number) => {
    onDistanceChange(distance);
    setModalVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.7}
      >
        <Ionicons name="location-outline" size={18} color={colors.primary[500]} />
        <Text style={styles.filterText}>{getCurrentLabel()}</Text>
        <Ionicons name="chevron-down" size={16} color={colors.gray[600]} />
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Distance</Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={24} color={colors.gray[700]} />
              </TouchableOpacity>
            </View>

            <View style={styles.optionsContainer}>
              {DISTANCE_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.optionItem,
                    currentDistance === option.value && styles.optionItemSelected,
                  ]}
                  onPress={() => handleSelect(option.value)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.optionText,
                      currentDistance === option.value && styles.optionTextSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                  {currentDistance === option.value && (
                    <Ionicons name="checkmark" size={22} color={colors.primary[500]} />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.privacyNote}>
              <Ionicons name="shield-checkmark" size={14} color={colors.gray[600]} />
              {' '}Your exact location is never shown to others
            </Text>
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.gray[200],
    gap: spacing.xs,
  },
  filterText: {
    fontSize: typography.sizes.base,
    lineHeight: typography.sizes.base * typography.lineHeights.normal,
    color: colors.gray[900],
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing['2xl'],
    paddingHorizontal: spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: '600',
    lineHeight: typography.sizes.xl * typography.lineHeights.normal,
    color: colors.gray[900],
  },
  optionsContainer: {
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.gray[50],
  },
  optionItemSelected: {
    backgroundColor: colors.primary[500] + '10',
  },
  optionText: {
    fontSize: typography.sizes.lg,
    lineHeight: typography.sizes.lg * typography.lineHeights.normal,
    color: colors.gray[700],
  },
  optionTextSelected: {
    color: colors.primary[500],
    fontWeight: '600',
  },
  privacyNote: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.sizes.sm * typography.lineHeights.normal,
    color: colors.gray[600],
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
