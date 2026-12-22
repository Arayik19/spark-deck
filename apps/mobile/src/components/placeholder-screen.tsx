import {Text, View, StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {type, colors, spacing} from '@/theme';

type PlaceholderScreenProps = {body: string; title: string};

export const PlaceholderScreen = ({body, title}: PlaceholderScreenProps) => {
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.paper},
  content: {padding: spacing.xl, gap: spacing.sm},
  title: {...type.display, color: colors.ink},
  body: {...type.body, color: colors.muted},
});
