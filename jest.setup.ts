// Mock expo-secure-store with an in-memory key-value store
jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();

  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 6,
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
  };
});

// Mock @react-native-async-storage/async-storage with an in-memory Map
jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map<string, string>();

  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (key: string) => store.get(key) ?? null),
      setItem: jest.fn(async (key: string, value: string) => {
        store.set(key, value);
      }),
      removeItem: jest.fn(async (key: string) => {
        store.delete(key);
      }),
      clear: jest.fn(async () => {
        store.clear();
      }),
    },
  };
});

// Mock @expo/vector-icons Feather as simple Text elements for readable component tests
jest.mock('@expo/vector-icons/Feather', () => {
  const mockReact = require('react');
  const { Text: MockText } = require('react-native');

  return function MockFeatherIcon({ name }: { name: string }) {
    return mockReact.createElement(MockText, { testID: `icon-${name}` }, name);
  };
});

jest.mock('@expo/vector-icons', () => {
  const mockReact = require('react');
  const { Text: MockText } = require('react-native');

  function MockFeatherIcon({ name }: { name: string }) {
    return mockReact.createElement(MockText, { testID: `icon-${name}` }, name);
  }

  return {
    Feather: MockFeatherIcon,
  };
});

// Mock react-native-gesture-handler root view for Jest environment
jest.mock('react-native-gesture-handler', () => {
  const { View: MockView } = require('react-native');
  return {
    GestureHandlerRootView: MockView,
  };
});
