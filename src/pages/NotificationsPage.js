import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Palette } from '../utils/palette';

const NotificationsPage = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={styles.placeholder} />
      </View>
      
      <View style={styles.content}>
        <Text style={styles.comingSoonIcon}>🔔</Text>
        <Text style={styles.comingSoonText}>Coming Soon</Text>
        <Text style={styles.description}>
          Stay updated with personalized reminders, wellness tips, and important mental health notifications.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.backgroundColor,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: Palette.mentalHealthBlue,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: Palette.mentalHealthWhite,
    fontSize: 16,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Palette.mentalHealthWhite,
  },
  placeholder: {
    width: 60,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  comingSoonIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  comingSoonText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Palette.dark,
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: Palette.darkHint,
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default NotificationsPage;