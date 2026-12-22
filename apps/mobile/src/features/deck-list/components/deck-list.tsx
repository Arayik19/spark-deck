import type {DeckSummary} from '@/hooks/use-decks';

import {useState} from 'react';
import {Text, View, Pressable} from 'react-native';
import {styles} from './deck-list.styles';
import {DeckCard} from '@/components/deck-card';

type DeckListProps = {
  decks: DeckSummary[];
  onPlay: (id: string) => void;
  onRemove: (id: string) => void;
};

/**
 * Every deck, with a Remove button under the ones that can go. Removing asks
 * first, in place: React Native's Alert does nothing on web.
 */
export const DeckList = ({decks, onPlay, onRemove}: DeckListProps) => {
  const [confirmingId, setConfirmingId] = useState<string>();

  return (
    <View style={styles.list}>
      {decks.map(({deck, isActive, keptCount, isRemovable}) => (
        <View key={deck.id} style={styles.item}>
          <DeckCard
            title={deck.title}
            isActive={isActive}
            keptCount={keptCount}
            cardCount={deck.cards.length}
            onPress={() => onPlay(deck.id)}
          />

          {isRemovable && confirmingId !== deck.id ? (
            <Pressable
              style={styles.action}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${deck.title}`}
              onPress={() => setConfirmingId(deck.id)}
            >
              <Text style={styles.actionText}>Remove</Text>
            </Pressable>
          ) : null}

          {isRemovable && confirmingId === deck.id ? (
            <View style={styles.confirm} accessibilityLiveRegion="polite">
              <Text style={styles.question}>
                {keptCount > 0 ? 'Remove it and its kept cards?' : 'Remove this deck?'}
              </Text>

              <Pressable
                style={styles.action}
                accessibilityRole="button"
                onPress={() => setConfirmingId(undefined)}
              >
                <Text style={styles.actionText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={styles.action}
                accessibilityRole="button"
                accessibilityLabel={`Yes, remove ${deck.title}`}
                onPress={() => onRemove(deck.id)}
              >
                <Text style={[styles.actionText, styles.yes]}>Yes, remove</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
};
