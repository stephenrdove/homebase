import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'subtitle' | 'headline' | 'small' | 'smallBold' | 'code';
  themeColor?: ThemeColor;
};

/**
 * In React Native, all text must be inside <Text>, and text styles don't
 * inherit from a parent <View> the way CSS does. This wrapper applies the
 * current theme's text color and a few standard sizes.
 */
export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  default: {
    fontSize: 17,
    lineHeight: 22,
  },
  title: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600',
  },
  headline: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
  },
  small: {
    fontSize: 13,
    lineHeight: 18,
  },
  smallBold: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  code: {
    fontFamily: Fonts.mono,
    fontSize: 13,
  },
});
