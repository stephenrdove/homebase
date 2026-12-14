import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = Omit<PressableProps, 'children'> & {
  title: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'plain';
  size?: 'regular' | 'small';
};

/**
 * React Native has no <button>. Pressable is the building block for anything
 * tappable; the `pressed` value lets us dim it while a finger is down.
 */
export function Button({ title, variant = 'primary', size = 'regular', style, ...rest }: Props) {
  const theme = useTheme();

  const background = {
    primary: theme.tint,
    secondary: theme.backgroundSelected,
    danger: 'transparent',
    plain: 'transparent',
  }[variant];
  const color = {
    primary: theme.onTint,
    secondary: theme.text,
    danger: theme.danger,
    plain: theme.tint,
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      style={(state) => [
        styles.base,
        size === 'small' ? styles.small : styles.regular,
        { backgroundColor: background, opacity: state.pressed || rest.disabled ? 0.6 : 1 },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}>
      <Text style={[styles.label, size === 'small' && styles.smallLabel, { color }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius,
  },
  regular: {
    paddingVertical: Spacing.three - 2,
    paddingHorizontal: Spacing.three,
  },
  small: {
    paddingVertical: Spacing.one + 2,
    paddingHorizontal: Spacing.three - 4,
    borderRadius: 999,
  },
  label: {
    fontSize: 17,
    fontWeight: '600',
  },
  smallLabel: {
    fontSize: 15,
  },
});
