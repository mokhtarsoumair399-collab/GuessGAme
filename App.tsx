import 'react-native-gesture-handler';

import React, { useMemo, useState } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import Toast from 'react-native-toast-message';

import FeedbackScreen from './screens/FeedbackScreen';
import GuessInputScreen from './screens/GuessInputScreen';

export type GuessEntry = {
  value: number;
  symbol: '-' | '+' | '🎉';
  message: string;
};

export type RootStackParamList = {
  GuessInput: undefined;
  Feedback: {
    latestGuess: GuessEntry;
    attemptsLeft: number;
    isCorrect: boolean;
    isGameOver: boolean;
    secretNumber: number;
    history: GuessEntry[];
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const createSecretNumber = () => Math.floor(Math.random() * 100) + 1;

export default function App() {
  const [secretNumber, setSecretNumber] = useState(createSecretNumber);
  const [attemptsLeft, setAttemptsLeft] = useState(3);
  const [history, setHistory] = useState<GuessEntry[]>([]);

  const theme = useMemo(
    () => ({
      ...DefaultTheme,
      colors: {
        ...DefaultTheme.colors,
        background: '#f7f3ff',
        card: '#ffffff',
        primary: '#6B46C0',
        text: '#22163d',
        border: '#ded2fb',
        notification: '#6B46C0',
      },
    }),
    [],
  );

  const resetGame = () => {
    setSecretNumber(createSecretNumber());
    setAttemptsLeft(3);
    setHistory([]);
  };

  return (
    <NavigationContainer theme={theme}>
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName="GuessInput"
        screenOptions={{
          headerStyle: { backgroundColor: '#6B46C0' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: '#f7f3ff' },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="GuessInput" options={{ title: 'Guess the Number' }}>
          {(props) => (
            <GuessInputScreen
              {...props}
              secretNumber={secretNumber}
              attemptsLeft={attemptsLeft}
              history={history}
              setAttemptsLeft={setAttemptsLeft}
              setHistory={setHistory}
              onResetGame={resetGame}
            />
          )}
        </Stack.Screen>
        <Stack.Screen
          name="Feedback"
          options={{
            title: 'Feedback',
            presentation: 'card',
          }}
        >
          {(props) => <FeedbackScreen {...props} onResetGame={resetGame} />}
        </Stack.Screen>
      </Stack.Navigator>
      <Toast />
    </NavigationContainer>
  );
}
