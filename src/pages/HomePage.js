import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { signOut } from 'firebase/auth';
import { auth } from '../database/firebase';
import { Palette } from '../utils/palette';
import { buildApiUrl } from '../config/api';

const HomePage = () => {
  const navigation = useNavigation();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentDate, setCurrentDate] = useState('');
  const [journalEntries, setJournalEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  useEffect(() => {
    const date = new Date();
    const formattedDate = `${date.getFullYear()} ${monthNames[date.getMonth()]} ${date.getDate()}`;
    setCurrentDate(formattedDate);
    
    const unsubscribe = navigation.addListener('focus', () => {
      getJournalEntries();
    });

    return unsubscribe;
  }, [navigation]);

  const getJournalEntries = async () => {
    // For HomePage, we'll show a message to use the dedicated Journal page
    // This prevents Firestore errors and directs users to the proper journal functionality
    setJournalEntries([]);
  };

  const addJournalEntry = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required!');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Description is required!');
      return;
    }

    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user || !user.email) {
        Alert.alert('Error', 'User not authenticated');
        return;
      }

      const journalData = {
        user_id: user.email,
        journal_text: `${title.trim()}\n\n${description.trim()}`,
      };

      // Call backend API
      const response = await fetch(buildApiUrl('/store_journal'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(journalData),
      });

      const result = await response.json();

      if (response.ok && result.status === 'success') {
        setTitle('');
        setDescription('');
        setIsEditMode(false);
        Alert.alert('Success', 'Journal entry saved successfully!');
      } else {
        Alert.alert('Error', result.message || 'Failed to save journal entry');
      }
    } catch (error) {
      console.error('Error saving journal:', error);
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigation.replace('SignIn');
    } catch (error) {
      Alert.alert('Error', 'Failed to sign out');
    }
  };

  const renderJournalEntry = ({ item }) => (
    <View style={styles.journalEntry}>
      <Text style={styles.entryTitle}>{item.title}</Text>
      <Text style={styles.entryDate}>{item.date}</Text>
      <Text style={styles.entryDescription} numberOfLines={3}>
        {item.description}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Daily Journal</Text>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setShowMenu(true)}
        >
          <Text style={styles.menuButtonText}>☰</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Date */}
        <Text style={styles.dateText}>{currentDate}</Text>

        {/* Edit Mode Toggle */}
        <View style={styles.editToggle}>
          {!isEditMode ? (
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => setIsEditMode(true)}
            >
              <Text style={styles.editButtonText}>✏️ Write Entry</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setIsEditMode(false)}
            >
              <Text style={styles.closeButtonText}>✕ Close</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Journal Entry Form */}
        {isEditMode && (
          <View style={styles.form}>
            <TextInput
              style={styles.titleInput}
              placeholder="Title"
              value={title}
              onChangeText={setTitle}
              placeholderTextColor={Palette.darkHint}
            />
            
            <TextInput
              style={styles.descriptionInput}
              placeholder="Start Writing..."
              value={description}
              onChangeText={setDescription}
              multiline
              placeholderTextColor={Palette.darkHint}
            />
            
            <TouchableOpacity
              style={styles.addButton}
              onPress={addJournalEntry}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={Palette.mentalHealthWhite} />
              ) : (
                <Text style={styles.addButtonText}>Add to Journal</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Journal Entries List */}
        <View style={styles.entriesContainer}>
          <Text style={styles.entriesTitle}>Recent Entries</Text>
          {loading && journalEntries.length === 0 ? (
            <ActivityIndicator size="large" color={Palette.mentalHealthBlue} />
          ) : (
            <FlatList
              data={journalEntries}
              renderItem={renderJournalEntry}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              style={styles.entriesList}
            />
          )}
        </View>
      </View>

      {/* Menu Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showMenu}
        onRequestClose={() => setShowMenu(false)}
      >
        <TouchableOpacity
          style={styles.menuOverlay}
          onPress={() => setShowMenu(false)}
        >
          <View style={styles.menuContainer}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                navigation.navigate('Journal');
                setShowMenu(false);
              }}
            >
              <Text style={styles.menuItemIcon}>📖</Text>
              <Text style={styles.menuItemText}>My Journal</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                navigation.navigate('MoodTracker');
                setShowMenu(false);
              }}
            >
              <Text style={styles.menuItemIcon}>😊</Text>
              <Text style={styles.menuItemText}>Mood Tracker</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                navigation.navigate('Chatbot');
                setShowMenu(false);
              }}
            >
              <Text style={styles.menuItemIcon}>🤖</Text>
              <Text style={styles.menuItemText}>AI Chatbot</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                navigation.navigate('Checkins');
                setShowMenu(false);
              }}
            >
              <Text style={styles.menuItemIcon}>✅</Text>
              <Text style={styles.menuItemText}>Check-ins</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                navigation.navigate('Notifications');
                setShowMenu(false);
              }}
            >
              <Text style={styles.menuItemIcon}>🔔</Text>
              <Text style={styles.menuItemText}>Notifications</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                navigation.navigate('Profile');
                setShowMenu(false);
              }}
            >
              <Text style={styles.menuItemIcon}>👤</Text>
              <Text style={styles.menuItemText}>My Profile</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.menuItem, styles.signOutItem]}
              onPress={() => {
                setShowMenu(false);
                handleSignOut();
              }}
            >
              <Text style={styles.menuItemIcon}>🚪</Text>
              <Text style={styles.menuItemText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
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
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Palette.mentalHealthWhite,
  },
  menuButton: {
    padding: 8,
  },
  menuButtonText: {
    fontSize: 24,
    color: Palette.mentalHealthWhite,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  dateText: {
    fontSize: 18,
    fontWeight: '600',
    color: Palette.dark,
    textAlign: 'center',
    marginBottom: 20,
  },
  editToggle: {
    alignItems: 'center',
    marginBottom: 20,
  },
  editButton: {
    backgroundColor: Palette.mentalHealthBlue,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  editButtonText: {
    color: Palette.mentalHealthWhite,
    fontSize: 16,
    fontWeight: '600',
  },
  closeButton: {
    backgroundColor: Palette.darkHint,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  closeButtonText: {
    color: Palette.mentalHealthWhite,
    fontSize: 16,
    fontWeight: '600',
  },
  form: {
    marginBottom: 20,
  },
  titleInput: {
    backgroundColor: Palette.white0,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Palette.dark,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Palette.white2,
  },
  descriptionInput: {
    backgroundColor: Palette.white0,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Palette.dark,
    height: 120,
    textAlignVertical: 'top',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Palette.white2,
  },
  addButton: {
    backgroundColor: Palette.mentalHealthAccent,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  addButtonText: {
    color: Palette.mentalHealthWhite,
    fontSize: 16,
    fontWeight: '600',
  },
  entriesContainer: {
    flex: 1,
  },
  entriesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Palette.dark,
    marginBottom: 12,
  },
  entriesList: {
    flex: 1,
  },
  journalEntry: {
    backgroundColor: Palette.white0,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Palette.white2,
  },
  entryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Palette.dark,
    marginBottom: 4,
  },
  entryDate: {
    fontSize: 12,
    color: Palette.darkHint,
    marginBottom: 8,
  },
  entryDescription: {
    fontSize: 14,
    color: Palette.dark,
    lineHeight: 20,
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContainer: {
    backgroundColor: Palette.white0,
    borderRadius: 16,
    padding: 20,
    margin: 20,
    minWidth: 250,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  signOutItem: {
    borderTopWidth: 1,
    borderTopColor: Palette.white2,
    marginTop: 8,
    paddingTop: 16,
  },
  menuItemIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  menuItemText: {
    fontSize: 16,
    color: Palette.dark,
    fontWeight: '500',
  },
});

export default HomePage;