import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';

import { RootStackParamList } from '../App';

type Props = NativeStackScreenProps<RootStackParamList, 'Feedback'> & {
  onResetGame: () => void;
};

export default function FeedbackScreen({ route, navigation, onResetGame }: Props) {
  const { latestGuess, attemptsLeft, isCorrect, isGameOver, secretNumber, history } = route.params;
  const scale = useRef(new Animated.Value(0.6)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        friction: 6,
      }),
      Animated.timing(fade, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, scale]);

  const symbolColor = isCorrect ? '#15803d' : latestGuess.symbol === '-' ? '#2563eb' : '#ea580c';
  const symbolText = isCorrect ? '🎉' : latestGuess.symbol;
  const title = isCorrect ? 'You got it!' : isGameOver ? 'Game Over' : 'Keep going';
  const description = isCorrect
    ? 'Correct!'
    : latestGuess.symbol === '-'
      ? 'Too low! The number is higher.'
      : 'Too high! The number is lower.';

  const handleTryAgain = () => {
    navigation.goBack();
  };

  const handlePlayAgain = () => {
    onResetGame();
    navigation.popToTop();
    Toast.show({
      type: 'info',
      text1: 'New game started',
      text2: 'A new secret number is ready.',
      position: 'top',
      topOffset: 60,
    });
  };

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { paddingHorizontal: isTablet ? 32 : 20 },
      ]}
    >
      <View style={[styles.card, isTablet && styles.cardTablet]}>
        <Text style={styles.guessLabel}>You guessed</Text>
        <Text style={styles.guessValue}>{latestGuess.value}</Text>

        <Animated.View
          style={[
            styles.symbolWrap,
            {
              transform: [{ scale }],
              opacity: fade,
            },
          ]}
        >
          <Text style={[styles.symbol, { color: symbolColor }]}>{symbolText}</Text>
        </Animated.View>

        <Text style={[styles.title, { color: isCorrect ? '#15803d' : isGameOver ? '#b91c1c' : '#22163d' }]}>
          {title}
        </Text>
        <Text style={styles.description}>{description}</Text>

        <View style={styles.metaRow}>
          <View style={styles.metaChip}>
            <Text style={styles.metaText}>Attempts left: {attemptsLeft}/3</Text>
          </View>
          <View style={styles.metaChip}>
            <Text style={styles.metaText}>Secret: {isCorrect || isGameOver ? secretNumber : '???'}</Text>
          </View>
        </View>

        <View style={styles.historyBlock}>
          <Text style={styles.historyTitle}>Guess history</Text>
          {history.map((entry, index) => (
            <View key={`${entry.value}-${index}`} style={styles.historyCard}>
              <Text style={styles.historyLabel}>Guess #{index + 1}</Text>
              <Text style={styles.historyValue}>{entry.value}</Text>
              <Text style={styles.historySymbol}>{entry.symbol}</Text>
            </View>
          ))}
        </View>

        {!isCorrect && !isGameOver ? (
          <Pressable style={({ pressed }) => [styles.button, styles.primaryButton, pressed && styles.buttonPressed]} onPress={handleTryAgain}>
            <Text style={styles.primaryButtonText}>Guess Again</Text>
          </Pressable>
        ) : (
          <Pressable style={({ pressed }) => [styles.button, styles.primaryButton, pressed && styles.buttonPressed]} onPress={handlePlayAgain}>
            <Text style={styles.primaryButtonText}>Play Again</Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 28,
    padding: 24,
    shadowColor: '#2a124d',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  cardTablet: {
    maxWidth: 720,
    alignSelf: 'center',
    width: '100%',
  },
  guessLabel: {
    fontSize: 16,
    textAlign: 'center',
    color: '#756397',
    fontWeight: '700',
  },
  guessValue: {
    marginTop: 8,
    fontSize: 46,
    fontWeight: '900',
    textAlign: 'center',
    color: '#22163d',
  },
  symbolWrap: {
    alignSelf: 'center',
    marginTop: 18,
    marginBottom: 14,
    minWidth: 132,
    minHeight: 132,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f6f1ff',
  },
  symbol: {
    fontSize: 72,
    fontWeight: '900',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
  },
  description: {
    marginTop: 8,
    fontSize: 17,
    lineHeight: 26,
    textAlign: 'center',
    color: '#5f4b8b',
  },
  metaRow: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  metaChip: {
    backgroundColor: '#efe8ff',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  metaText: {
    color: '#5b3aa8',
    fontWeight: '800',
  },
  historyBlock: {
    marginTop: 24,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#22163d',
    marginBottom: 12,
  },
  historyCard: {
    backgroundColor: '#faf7ff',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#4f3e73',
  },
  historyValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#22163d',
    marginRight: 14,
  },
  historySymbol: {
    fontSize: 24,
    fontWeight: '900',
    color: '#6B46C0',
  },
  button: {
    borderRadius: 18,
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  primaryButton: {
    backgroundColor: '#6B46C0',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '800',
  },
  buttonPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
});
