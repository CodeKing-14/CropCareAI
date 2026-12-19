import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FontAwesome5, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import SplashScreen from '../screens/SplashScreen';
import LanguageSelectionScreen from '../screens/LanguageSelectionScreen';
import RoleSelectionScreen from '../screens/RoleSelectionScreen';
import LoginScreen from '../screens/LoginScreen';
import ChatScreen from '../screens/ChatScreen';
import ExpertChatScreen from '../screens/ExpertChatScreen';
import ReportScreen from '../screens/ReportScreen';
import { useAppState } from '../context/AppStateContext';
import { colors } from '../theme/theme';
import { t } from '../utils/i18n';
import type {
  ExpertTabParamList,
  FarmerTabParamList,
  RootStackParamList,
} from '../types/models';

const Stack = createNativeStackNavigator<RootStackParamList>();
const FarmerTab = createBottomTabNavigator<FarmerTabParamList>();
const ExpertTab = createBottomTabNavigator<ExpertTabParamList>();

const sharedTabOptions = {
  headerShown: false,
  tabBarActiveTintColor: colors.crop600,
  tabBarInactiveTintColor: colors.textSubtle,
  tabBarStyle: {
    backgroundColor: colors.white,
    borderTopColor: colors.softBorder,
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 84 : 66,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
  },
  tabBarLabelStyle: {
    fontSize: 11.5,
    fontWeight: '700' as const,
  },
};

function FarmerTabsNavigator() {
  const { language } = useAppState();

  return (
    <FarmerTab.Navigator screenOptions={sharedTabOptions}>
      <FarmerTab.Screen
        name="Chat"
        component={ChatScreen}
        options={{
          tabBarLabel: t('aiCropChat', language),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="sprout" size={size} color={color} />
          ),
        }}
      />
      <FarmerTab.Screen
        name="ExpertChat"
        component={ExpertChatScreen}
        options={{
          tabBarLabel: t('contactExpert', language),
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="user-md" size={Math.max(18, size - 3)} color={color} />
          ),
        }}
      />
      <FarmerTab.Screen
        name="Report"
        component={ReportScreen}
        options={{
          tabBarLabel: t('reports', language),
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="assessment" size={size} color={color} />
          ),
        }}
      />
    </FarmerTab.Navigator>
  );
}

function ExpertTabsNavigator() {
  const { language } = useAppState();

  return (
    <ExpertTab.Navigator screenOptions={sharedTabOptions}>
      <ExpertTab.Screen
        name="ExpertChat"
        component={ExpertChatScreen}
        options={{
          tabBarLabel: t('expertSupport', language),
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="support-agent" size={size} color={color} />
          ),
        }}
      />
      <ExpertTab.Screen
        name="Report"
        component={ReportScreen}
        options={{
          tabBarLabel: t('reports', language),
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="assessment" size={size} color={color} />
          ),
        }}
      />
    </ExpertTab.Navigator>
  );
}

export default function AppNavigator() {
  const { hydrated, authenticated, role } = useAppState();

  if (!hydrated) {
    return null;
  }

  const initialRouteName: keyof RootStackParamList =
    authenticated && role === 'expert'
      ? 'ExpertTabs'
      : authenticated && role === 'farmer'
      ? 'FarmerTabs'
      : 'Splash';

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRouteName}
        screenOptions={{
          headerShown: false,
          animation: 'fade_from_bottom',
          contentStyle: styles.stackContent,
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Language" component={LanguageSelectionScreen} />
        <Stack.Screen name="Role" component={RoleSelectionScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="FarmerTabs" component={FarmerTabsNavigator} />
        <Stack.Screen name="ExpertTabs" component={ExpertTabsNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  stackContent: {
    backgroundColor: colors.pageGradStart,
  },
});
