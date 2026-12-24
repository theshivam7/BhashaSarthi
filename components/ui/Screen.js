import { ScrollView, StyleSheet, View } from 'react-native';
import { CONTENT_WIDTH, space, useTheme } from '../../theme';
import Backdrop from './Backdrop';

export default function Screen({ children, ...props }) {
  const { colors } = useTheme();
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      {...props}
      style={{ backgroundColor: colors.background }}
    >
      <Backdrop />
      <View style={styles.content}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: CONTENT_WIDTH,
    alignSelf: 'center',
    padding: space.l,
    paddingBottom: space.xxl * 2,
    gap: space.m,
  },
});
