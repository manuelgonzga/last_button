import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View, Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { supabase } from './src/utils/supabaseClient';
import { ensureUsername } from './src/utils/usernameGenerator';
import { initTelemetry, trackAppOpen } from './src/utils/telemetry';
import GameScreen from './src/screens/GameScreen';
import ShopScreen from './src/screens/ShopScreen';
import OptionsScreen from './src/screens/OptionsScreen';
import { Ionicons } from '@expo/vector-icons';
import { LanguageProvider, useLanguage } from './src/contexts/LanguageContext';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: 'https://b0374c9fff79103b36361addda7168cc@o4511105867251712.ingest.de.sentry.io/4511111675707473',

  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: true,

  // Enable Logs
  enableLogs: true,
  integrations: [Sentry.feedbackIntegration()],

  // uncomment the line below to enable Spotlight (https://spotlightjs.com)
  // spotlight: __DEV__,
});

const Tab = createMaterialTopTabNavigator();

export default Sentry.wrap(function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (Platform.OS === 'android') {
      NavigationBar.setPositionAsync('absolute');
      NavigationBar.setVisibilityAsync('hidden');
      NavigationBar.setBehaviorAsync('overlay-swipe');
    }
  }, []);

  useEffect(() => {
    const initUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();

        if (!session) {
          const { error } = await supabase.auth.signInAnonymously();
          if (error) {
            console.warn('Anonymous sign-in failed:', error.message);
          }
        }

        await ensureUsername();

        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          initTelemetry(user.id);
          trackAppOpen();
        }
      } catch (e) {
        console.warn('Init error:', e);
      } finally {
        setLoading(false);
      }
    };

    initUser();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#ffffff' }}>
        <ActivityIndicator size="small" color="#000000" />
      </View>
    );
  }

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppNavigator />
      </LanguageProvider>
    </ThemeProvider>
  );
});

function AppNavigator() {
  const { t } = useLanguage();
  const { theme } = useTheme();

  return (
    <NavigationContainer>
      <Tab.Navigator
        tabBarPosition="bottom"
        screenOptions={({ route }) => ({
          headerShown: false,
          swipeEnabled: true,
          tabBarIcon: ({ focused, color }) => {
            let iconName: keyof typeof Ionicons.glyphMap;

            if (route.name === 'Game') {
              iconName = focused ? 'ellipse' : 'ellipse-outline';
            } else if (route.name === 'Shop') {
              iconName = focused ? 'bag-handle' : 'bag-handle-outline';
            } else if (route.name === 'Options') {
              iconName = focused ? 'settings' : 'settings-outline';
            } else {
              iconName = 'ellipse';
            }

            return <Ionicons name={iconName} size={22} color={color} />;
          },
          tabBarShowIcon: true,
          tabBarShowLabel: true,
          tabBarIndicatorStyle: {
            backgroundColor: 'transparent',
          },
          tabBarStyle: {
            backgroundColor: theme.tabBg,
            borderTopColor: theme.tabBorder,
            borderTopWidth: 1,
            elevation: 0,
            shadowOpacity: 0,
            height: 65,
            paddingBottom: 0,
            paddingTop: 0,
          },
          tabBarActiveTintColor: theme.text,
          tabBarInactiveTintColor: theme.textMuted,
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '700',
            letterSpacing: 2,
            textTransform: 'uppercase',
            margin: 0,
            marginTop: 4,
          },
          tabBarIconStyle: {
            width: 24,
            height: 24,
          },
        })}
        initialRouteName="Game"
      >
        <Tab.Screen
          name="Shop"
          component={ShopScreen}
          options={{ tabBarLabel: t('tab_shop') }}
        />
        <Tab.Screen
          name="Game"
          component={GameScreen}
          options={{ tabBarLabel: t('tab_game') }}
        />
        <Tab.Screen
          name="Options"
          component={OptionsScreen}
          options={{ tabBarLabel: t('tab_options') }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
