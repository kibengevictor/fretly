import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ProgressProvider } from '../../src/contexts/ProgressContext';
import { Redirect } from 'expo-router';
import { useAuth } from '../../src/contexts/AuthContext';

export default function TabLayout() {
  const { user } = useAuth();
  if (!user) return <Redirect href="/auth" />;

  return (
    <ProgressProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#4ade80',
          tabBarInactiveTintColor: '#555',
          tabBarStyle: {
            backgroundColor: '#111',
            borderTopColor: '#222',
            borderTopWidth: 1,
            paddingTop: 4,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '500',
          },
        }}
      >
        <Tabs.Screen
          name="lessons"
          options={{
            title: 'Lessons',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="book-outline" size={size - 2} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="tuner"
          options={{
            title: 'Tuner',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="radio-outline" size={size - 2} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="songs"
          options={{
            title: 'Songs',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="musical-notes-outline" size={size - 2} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="practice"
          options={{
            title: 'Practice',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="timer-outline" size={size - 2} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="account"
          options={{
            title: 'You',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person-outline" size={size - 2} color={color} />
            ),
          }}
        />
      </Tabs>
    </ProgressProvider>
  );
}
