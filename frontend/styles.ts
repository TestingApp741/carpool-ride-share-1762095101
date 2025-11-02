import { StyleSheet, Platform, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Color palette constants for consistent theming
export const COLORS = {
  primary: '#2E86DE',          // Primary brand blue
  secondary: '#F1C40F',        // Accent yellow
  background: '#FFFFFF',       // Default background white
  surface: '#F8F9FA',          // Light surface background
  textPrimary: '#212529',      // Primary text color (dark)
  textSecondary: '#6C757D',    // Secondary text color (gray)
  border: '#CED4DA',           // Border color
  error: '#E74C3C',            // Error red
  success: '#28A745',          // Success green
  warning: '#FFC107',          // Warning amber
  disabled: '#ADB5BD',         // Disabled gray
};

// Font size constants with scaling for accessibility
export const FONT_SIZES = {
  small: 12,
  regular: 16,
  medium: 18,
  large: 22,
  xlarge: 28,
};

// Spacing constants for margin and padding
export const SPACING = {
  tiny: 4,
  small: 8,
  regular: 16,
  medium: 24,
  large: 32,
  xlarge: 40,
};

// Border radius constants for rounded corners
export const BORDER_RADIUS = {
  small: 4,
  regular: 8,
  large: 12,
  round: 9999,
};

// Common shadow styles for iOS and Android
const SHADOW = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  android: {
    elevation: 3,
  },
});

// Centralized styles for reusable UI components
export const styles = StyleSheet.create({
  // Container styles
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.regular,
    paddingTop: Platform.OS === 'android' ? SPACING.medium : SPACING.large,
  },

  // Centered content container
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Text styles
  textPrimary: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.regular,
    fontWeight: '400',
  },
  textSecondary: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.small,
    fontWeight: '300',
  },
  textHeading: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.large,
    fontWeight: '600',
  },
  textError: {
    color: COLORS.error,
    fontSize: FONT_SIZES.small,
    fontWeight: '400',
  },

  // Button styles
  buttonPrimary: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.small,
    paddingHorizontal: SPACING.medium,
    borderRadius: BORDER_RADIUS.regular,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOW,
  },
  buttonPrimaryDisabled: {
    backgroundColor: COLORS.disabled,
  },
  buttonTextPrimary: {
    color: COLORS.background,
    fontSize: FONT_SIZES.medium,
    fontWeight: '600',
  },

  // Input field styles
  inputField: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.small,
    paddingVertical: SPACING.small,
    paddingHorizontal: SPACING.regular,
    fontSize: FONT_SIZES.regular,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
  },
  inputFieldError: {
    borderColor: COLORS.error,
  },

  // Card container style
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.regular,
    padding: SPACING.medium,
    marginVertical: SPACING.small,
    ...SHADOW,
  },

  // List item style
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.small,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  // Header container style
  headerContainer: {
    width: '100%',
    paddingVertical: SPACING.medium,
    paddingHorizontal: SPACING.regular,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOW,
  },
  headerTitle: {
    color: COLORS.background,
    fontSize: FONT_SIZES.xlarge,
    fontWeight: '700',
  },

  // Modal container style
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    paddingHorizontal: SPACING.large,
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.large,
    padding: SPACING.large,
    ...SHADOW,
  },

  // Responsive image style
  responsiveImage: {
    width: SCREEN_WIDTH * 0.9,
    height: SCREEN_HEIGHT * 0.25,
    resizeMode: 'contain',
    borderRadius: BORDER_RADIUS.regular,
  },

  // Accessibility focus style
  focusOutline: {
    borderWidth: 2,
    borderColor: COLORS.secondary,
  },
});