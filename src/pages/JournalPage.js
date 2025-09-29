import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { auth } from '../database/firebase';
import { Palette } from '../utils/palette';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { buildApiUrl } from '../config/api';

const JournalPage = () => {
  const navigation = useNavigation();
  const [journalText, setJournalText] = useState('');
  const [loading, setLoading] = useState(false);
  const [journals, setJournals] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    loadJournals();
  }, []);

  const loadJournals = async () => {
    try {
      const storedJournals = await AsyncStorage.getItem('journals');
      if (storedJournals) {
        setJournals(JSON.parse(storedJournals));
      }
    } catch (error) {
      console.error('Error loading journals:', error);
    }
  };

  const saveJournalToStorage = async (newJournal) => {
    try {
      const storedJournals = await AsyncStorage.getItem('journals');
      const currentJournals = storedJournals ? JSON.parse(storedJournals) : [];
      currentJournals.unshift(newJournal);
      await AsyncStorage.setItem('journals', JSON.stringify(currentJournals));
      setJournals(currentJournals);
    } catch (error) {
      console.error('Error saving journal to storage:', error);
    }
  };

  const handleSaveJournal = async () => {
    if (!journalText.trim()) {
      Alert.alert('Empty Journal', 'Please write something in your journal before saving.');
      return;
    }

    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user || !user.email) {
        Alert.alert('Error', 'User not authenticated');
        setLoading(false);
        return;
      }

      const journalData = {
        user_id: user.email,
        journal_text: journalText.trim(),
      };

      // Call reflect-git-backend API
      const response = await fetch(buildApiUrl('/store_journal'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(journalData),
      });

      const result = await response.json();

      if (response.ok && result.status === 'success') {
        // Save locally as well
        const newJournal = {
          id: Date.now().toString(),
          text: journalText.trim(),
          date: new Date().toISOString(),
          user_id: user.email,
        };
        
        await saveJournalToStorage(newJournal);
        
        Alert.alert('Success', 'Journal saved successfully!');
        setJournalText('');
        setShowAddForm(false);
      } else {
        Alert.alert('Error', result.message || 'Failed to save journal');
      }
    } catch (error) {
      console.error('Error saving journal:', error);
      Alert.alert('Error', 'Network error. Journal saved locally only.');
      
      // Save locally even if API fails
      const newJournal = {
        id: Date.now().toString(),
        text: journalText.trim(),
        date: new Date().toISOString(),
        user_id: auth.currentUser?.email || 'unknown',
        synced: false,
      };
      
      await saveJournalToStorage(newJournal);
      setJournalText('');
      setShowAddForm(false);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadJournals();
    setRefreshing(false);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderJournalEntry = ({ item }) => (
    <View style={styles.journalEntry}>
      <View style={styles.journalHeader}>
        <Text style={styles.journalDate}>{formatDate(item.date)}</Text>
        {!item.synced && <Text style={styles.unsyncedIndicator}>Local Only</Text>}
      </View>
      <Text style={styles.journalText}>{item.text}</Text>
    </View>
  );

  if (showAddForm) {
    return (
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => setShowAddForm(false)}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Journal Entry</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.addForm}>
            <Text style={styles.promptText}>
              How are you feeling today? Share your thoughts, emotions, and experiences...
            </Text>
            
            <TextInput
              style={styles.textInput}
              multiline
              placeholder="Write your journal entry here..."
              placeholderTextColor={Palette.mentalHealthGray}
              value={journalText}
              onChangeText={setJournalText}
              autoFocus
            />

            <TouchableOpacity
              style={[styles.saveButton, loading && styles.saveButtonDisabled]}
              onPress={handleSaveJournal}
              disabled={loading}
            >
              <Text style={styles.saveButtonText}>
                {loading ? 'Saving...' : 'Save Journal Entry'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Journal</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddForm(true)}
        >
          <Text style={styles.addButtonText}>✏️ Write New Entry</Text>
        </TouchableOpacity>

        {journals.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>📖</Text>
            <Text style={styles.emptyStateTitle}>Start Your Journey</Text>
            <Text style={styles.emptyStateText}>
              Begin documenting your thoughts, feelings, and daily experiences. 
              Journaling can help improve your mental well-being and self-awareness.
            </Text>
          </View>
        ) : (
          <FlatList
            data={journals}
            renderItem={renderJournalEntry}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[Palette.mentalHealthBlue]}
                tintColor={Palette.mentalHealthBlue}
              />
            }
            contentContainerStyle={styles.journalList}
          />
        )}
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
    padding: 20,
  },
  addButton: {
    backgroundColor: Palette.mentalHealthBlue,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: Palette.mentalHealthBlue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonText: {
    color: Palette.mentalHealthWhite,
    fontSize: 18,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Palette.dark,
    marginBottom: 16,
    textAlign: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: Palette.darkHint,
    textAlign: 'center',
    lineHeight: 24,
  },
  journalList: {
    paddingBottom: 20,
  },
  journalEntry: {
    backgroundColor: Palette.mentalHealthWhite,
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: Palette.dark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  journalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  journalDate: {
    fontSize: 14,
    color: Palette.mentalHealthGray,
    fontWeight: '500',
  },
  unsyncedIndicator: {
    fontSize: 12,
    color: Palette.accent,
    fontWeight: '500',
    backgroundColor: Palette.white1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  journalText: {
    fontSize: 16,
    color: Palette.dark,
    lineHeight: 24,
  },
  addForm: {
    flex: 1,
  },
  promptText: {
    fontSize: 18,
    color: Palette.mentalHealthBlue,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 26,
  },
  textInput: {
    backgroundColor: Palette.mentalHealthWhite,
    borderRadius: 16,
    padding: 20,
    fontSize: 16,
    color: Palette.dark,
    textAlignVertical: 'top',
    minHeight: 300,
    marginBottom: 24,
    shadowColor: Palette.dark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 2,
    borderColor: Palette.mentalHealthLightBlue,
  },
  saveButton: {
    backgroundColor: Palette.mentalHealthAccent,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: Palette.mentalHealthAccent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  saveButtonDisabled: {
    backgroundColor: Palette.mentalHealthGray,
    shadowOpacity: 0.1,
  },
  saveButtonText: {
    color: Palette.mentalHealthWhite,
    fontSize: 18,
    fontWeight: '600',
  },
});

export default JournalPage;