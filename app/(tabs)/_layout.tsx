import { Tabs } from 'expo-router';
import { Text } from 'react-native';

export default function TabLayout() {
  // Removed profile check from here - index.tsx handles routing
  // This prevents race conditions and redundant profile fetches
  
  return (
    <Tabs 
      screenOptions={{ 
        headerShown: false,
        tabBarActiveTintColor: '#E94B98',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e5e7eb',
          paddingBottom: 8,
          paddingTop: 8,
          height: 70,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen 
        name="discover" 
        options={{ 
          title: 'Discover',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24, color }}>🔥</Text>
          ),
        }} 
      />
      <Tabs.Screen 
        name="matches" 
        options={{ 
          title: 'Matches',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24, color }}>💬</Text>
          ),
        }} 
      />
      <Tabs.Screen 
        name="community" 
        options={{ 
          title: 'Community',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24, color }}>👥</Text>
          ),
        }} 
      />
      <Tabs.Screen 
        name="profile" 
        options={{ 
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24, color }}>👤</Text>
          ),
        }} 
      />
      <Tabs.Screen 
        name="profile-detail" 
        options={{ 
          href: null, // Hide from tabs, accessible via navigation only
        }} 
      />
    </Tabs>
  );
}
