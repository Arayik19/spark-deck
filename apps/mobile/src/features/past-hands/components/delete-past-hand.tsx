import {useState} from 'react';
import {Text, View, Pressable} from 'react-native';
import {styles} from './delete-past-hand.styles';

type DeletePastHandProps = {
  onDelete: () => void;
};

/** Deletes a past hand for good, so it asks first, in place like the deck list does. */
export const DeletePastHand = ({onDelete}: DeletePastHandProps) => {
  const [isConfirming, setIsConfirming] = useState(false);

  if (!isConfirming) {
    return (
      <Pressable
        accessibilityRole="button"
        style={[styles.action, styles.start]}
        onPress={() => setIsConfirming(true)}
      >
        <Text style={styles.actionText}>Delete this hand</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.confirm} accessibilityLiveRegion="polite">
      <Text style={styles.question}>Delete it for good?</Text>

      <Pressable
        style={styles.action}
        accessibilityRole="button"
        onPress={() => setIsConfirming(false)}
      >
        <Text style={styles.actionText}>Cancel</Text>
      </Pressable>

      <Pressable style={styles.action} accessibilityRole="button" onPress={onDelete}>
        <Text style={[styles.actionText, styles.yes]}>Yes, delete</Text>
      </Pressable>
    </View>
  );
};
