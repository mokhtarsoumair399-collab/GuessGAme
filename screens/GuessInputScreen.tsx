import React, { useMemo, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';

import { GuessEntry, RootStackParamList } from '../App';

type Props = NativeStackScreenProps<RootStackParamList, 'GuessInput'> & {
  secretNumber: number;
  attemptsLeft: number;
  history: GuessEntry[];
  setAttemptsLeft: React.Dispatch<React.SetStateAction<number>>;
  setHistory: React.Dispatch<React.SetStateAction<GuessEntry[]>>;
  onResetGame: () => void;
};

export default function GuessInputScreen({
  navigation,
  secretNumber,
  attemptsLeft,
  history,
  setAttemptsLeft,
  setHistory,
  onResetGame,
}: Props) {
  const [guess, setGuess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const attemptsUsed = 3 - attemptsLeft;

  const historyCards = useMemo(
    () =>
      history.map((item, index) => (
        <View key={`${item.value}-${index}`} style={styles.historyCard}>
          <Text style={styles.historyLabel}>Guess #{index + 1}</Text>
          <Text style={styles.historyValue}>{item.value}</Text>
          <View
            style={[
              styles.feedbackBadge,
              item.symbol === '🎉'
                ? styles.badgeCorrect
                : item.symbol === '-'
                  ? styles.badgeLow
                  : styles.badgeHigh,
            ]}
          >
            <Text style={styles.feedbackSymbol}>{item.symbol}</Text>
          </View>
        </View>
      )),
    [history],
  );

  const showToast = (type: 'success' | 'error' | 'info', text1: string, text2?: string) => {
    Toast.show({
      type,
      text1,
      text2,
      position: 'top',
      visibilityTime: 1800,
      topOffset: 60,
    });
  };

  const handleReset = () => {
    if (isSubmitting) {
      return;
    }

    Keyboard.dismiss();
    setGuess('');
    onResetGame();
    showToast('info', 'Game reset', 'A fresh number has been picked.');
  };

  const handleConfirm = () => {
    if (isSubmitting) {
      return;
    }

    Keyboard.dismiss();

    const parsedGuess = Number.parseInt(guess, 10);
    const isValid = guess.trim().length > 0 && !Number.isNaN(parsedGuess) && parsedGuess >= 1 && parsedGuess <= 100;

    if (!isValid) {
      showToast('error', 'Invalid guess', 'Enter a whole number from 1 to 100.');
      return;
    }

    setIsSubmitting(true);

    const isCorrect = parsedGuess === secretNumber;
    const symbol: GuessEntry['symbol'] = isCorrect ? '🎉' : parsedGuess < secretNumber ? '-' : '+';
    const message = isCorrect
      ? 'Correct!'
      : parsedGuess < secretNumber
        ? 'Too low! The number is higher.'
        : 'Too high! The number is lower.';

    const nextEntry: GuessEntry = {
      value: parsedGuess,
      symbol,
      message,
    };

    const nextHistory = [...history, nextEntry];
    const nextAttemptsLeft = attemptsLeft - 1;
    const isGameOver = !isCorrect && nextAttemptsLeft === 0;

    setHistory(nextHistory);
    setAttemptsLeft(nextAttemptsLeft);
    setGuess('');

    if (isCorrect) {
      showToast('success', '🎉 Congratulations!', 'You guessed it right!');
    } else if (isGameOver) {
      showToast('error', 'Game Over!', `The number was ${secretNumber}.`);
    }

    navigation.navigate('Feedback', {
      latestGuess: nextEntry,
      attemptsLeft: nextAttemptsLeft,
      isCorrect,
      isGameOver,
      secretNumber,
      history: nextHistory,
    });

    setTimeout(() => {
      setIsSubmitting(false);
    }, 250);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: isTablet ? 32 : 20 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.heroCard, isTablet && styles.heroCardTablet]}>
          <Text style={styles.title}>Guess the Number</Text>
          <Text style={styles.subtitle}>I&apos;m thinking of a number between 1-100</Text>

          <View style={styles.attemptsChip}>
            <Text style={styles.attemptsText}>Attempts left: {attemptsLeft}/3</Text>
          </View>

          <TextInput
            value={guess}
            onChangeText={setGuess}
            keyboardType="numeric"
            placeholder="Enter your guess"
            placeholderTextColor="#8d7ab6"
            style={styles.input}
            maxLength={3}
            editable={!isSubmitting}
            returnKeyType="done"
            onSubmitEditing={handleConfirm}
          />

          <View style={styles.buttonRow}>
            <Pressable
              style={({ pressed }) => [
                styles.button,
                styles.primaryButton,
                pressed && !isSubmitting && styles.buttonPressed,
                isSubmitting && styles.buttonDisabled,
              ]}
              onPress={handleConfirm}
              disabled={isSubmitting}
            >
              <Text style={styles.primaryButtonText}>Confirm</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.button,
                styles.secondaryButton,
                pressed && !isSubmitting && styles.buttonPressed,
                isSubmitting && styles.buttonDisabled,
              ]}
              onPress={handleReset}
              disabled={isSubmitting}
            >
              <Text style={styles.secondaryButtonText}>Reset</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Previous Guesses</Text>
          <Text style={styles.sectionMeta}>{attemptsUsed}/3 used</Text>
        </View>

        {historyCards.length > 0 ? (
          historyCards
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>Your guesses will appear here after you confirm one.</Text>
          </View>
        )}

        <View style={styles.howToPlayCard}>
          <Text style={styles.howToPlayTitle}>How it works</Text>
          <Text style={styles.howToPlayText}>- means your guess was too low, + means it was too high.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 24,
    paddingBottom: 32,
  },
  heroCard: {
    backgroundColor: '#ffffff',
    borderRadius: 28,
    padding: 22,
    shadowColor: '#2a124d',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  heroCardTablet: {
    maxWidth: 720,
    alignSelf: 'center',
    width: '100%',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#22163d',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 10,
    fontSize: 16,
    lineHeight: 24,
    color: '#5f4b8b',
    textAlign: 'center',
  },
  attemptsChip: {
    alignSelf: 'center',
    marginTop: 20,
    marginBottom: 18,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#efe8ff',
  },
  attemptsText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#6B46C0',
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#d7c7fb',
    borderRadius: 18,
    backgroundColor: '#fbf9ff',
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    color: '#22163d',
    paddingVertical: 18,
    paddingHorizontal: 16,
    marginBottom: 18,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#6B46C0',
  },
  secondaryButton: {
    backgroundColor: '#ede6ff',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryButtonText: {
    color: '#5b3aa8',
    fontSize: 16,
    fontWeight: '800',
  },
  buttonPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  sectionHeader: {
    marginTop: 26,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#22163d',
  },
  sectionMeta: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7d6b9d',
  },
  historyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#281447',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  historyLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#4f3e73',
  },
  historyValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#22163d',
    marginRight: 14,
  },
  feedbackBadge: {
    minWidth: 48,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeLow: {
    backgroundColor: '#d9ebff',
  },
  badgeHigh: {
    backgroundColor: '#ffe7d6',
  },
  badgeCorrect: {
    backgroundColor: '#dcfce7',
  },
  feedbackSymbol: {
    fontSize: 24,
    fontWeight: '800',
    color: '#22163d',
  },
  emptyState: {
    backgroundColor: '#f0eafd',
    borderRadius: 20,
    padding: 18,
  },
  emptyStateText: {
    textAlign: 'center',
    color: '#6c5a91',
    fontSize: 15,
    lineHeight: 22,
  },
  howToPlayCard: {
    marginTop: 20,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#e6dbff',
  },
  howToPlayTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#22163d',
    marginBottom: 6,
  },
  howToPlayText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#6c5a91',
  },
});
