import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { auth } from '../database/firebase';
import { Palette } from '../utils/palette';
import { buildApiUrl } from '../config/api';

const ChatbotPage = () => {
  const navigation = useNavigation();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef(null);

  useEffect(() => {
    // Add welcome message
    const welcomeMessage = {
      id: '1',
      text: "Hi there! 🌟 I'm your personal wellness companion. I'm here to listen, support, and guide you through whatever you're experiencing. Whether you're feeling anxious, need motivation, or just want to talk about your day - I'm here for you. What's on your mind today?",
      isBot: true,
      timestamp: new Date().toISOString(),
    };
    setMessages([welcomeMessage]);
  }, []);

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isBot: false,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      const user = auth.currentUser;
      if (!user || !user.email) {
        Alert.alert('Error', 'User not authenticated');
        setLoading(false);
        return;
      }

      const chatData = {
        user_id: user.email,
        query: userMessage.text,
        top_k: 5,
      };

      const response = await fetch(buildApiUrl('/therapist'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(chatData),
      });

      const result = await response.json();

      if (response.ok && result.status === 'success') {
        const botMessage = {
          id: (Date.now() + 1).toString(),
          text: result.response,
          isBot: true,
          timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, botMessage]);
      } else {
        throw new Error(result.message || 'Failed to get response');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        text: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment. In the meantime, remember that you're not alone, and it's okay to feel whatever you're feeling. 💙",
        isBot: true,
        timestamp: new Date().toISOString(),
        isError: true,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const renderMessage = ({ item }) => (
    <View style={[
      styles.messageContainer,
      item.isBot ? styles.botMessageContainer : styles.userMessageContainer
    ]}>
      <View style={[
        styles.messageBubble,
        item.isBot ? styles.botBubble : styles.userBubble,
        item.isError && styles.errorBubble
      ]}>
        {item.isBot && (
          <Text style={styles.botIcon}>💙</Text>
        )}
        <Text style={[
          styles.messageText,
          item.isBot ? styles.botMessageText : styles.userMessageText
        ]}>
          {item.text}
        </Text>
      </View>
      <Text style={[
        styles.timestamp,
        item.isBot ? styles.botTimestamp : styles.userTimestamp
      ]}>
        {new Date(item.timestamp).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })}
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wellness Assistant</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.chatContainer}>
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>
            💙 Your Safe Space for Mental Wellness
          </Text>
          <Text style={styles.welcomeSubtext}>
            Share your thoughts, feelings, and experiences openly
          </Text>
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContent}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
        />

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={Palette.mentalHealthBlue} />
            <Text style={styles.loadingText}>Thinking...</Text>
          </View>
        )}
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Share what's on your mind..."
          placeholderTextColor={Palette.mentalHealthGray}
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
          editable={!loading}
        />
        <TouchableOpacity
          style={[styles.sendButton, (!inputText.trim() || loading) && styles.sendButtonDisabled]}
          onPress={sendMessage}
          disabled={!inputText.trim() || loading}
        >
          <Text style={styles.sendButtonText}>💙</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
  chatContainer: {
    flex: 1,
    backgroundColor: Palette.backgroundColor,
  },
  welcomeSection: {
    backgroundColor: Palette.mentalHealthLightBlue,
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Palette.white1,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: '600',
    color: Palette.mentalHealthBlue,
    textAlign: 'center',
    marginBottom: 8,
  },
  welcomeSubtext: {
    fontSize: 14,
    color: Palette.mentalHealthGray,
    textAlign: 'center',
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 20,
  },
  messageContainer: {
    marginBottom: 16,
  },
  botMessageContainer: {
    alignItems: 'flex-start',
  },
  userMessageContainer: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    marginBottom: 4,
  },
  botBubble: {
    backgroundColor: Palette.mentalHealthWhite,
    borderBottomLeftRadius: 8,
    shadowColor: Palette.dark,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  userBubble: {
    backgroundColor: Palette.mentalHealthBlue,
    borderBottomRightRadius: 8,
  },
  errorBubble: {
    backgroundColor: Palette.mentalHealthLightBlue,
    borderWidth: 1,
    borderColor: Palette.accent,
  },
  botIcon: {
    fontSize: 16,
    marginBottom: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  botMessageText: {
    color: Palette.dark,
  },
  userMessageText: {
    color: Palette.mentalHealthWhite,
  },
  timestamp: {
    fontSize: 12,
    marginHorizontal: 16,
  },
  botTimestamp: {
    color: Palette.mentalHealthGray,
    textAlign: 'left',
  },
  userTimestamp: {
    color: Palette.mentalHealthGray,
    textAlign: 'right',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: Palette.mentalHealthGray,
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
    backgroundColor: Palette.mentalHealthWhite,
    borderTopWidth: 1,
    borderTopColor: Palette.white1,
  },
  textInput: {
    flex: 1,
    borderWidth: 2,
    borderColor: Palette.mentalHealthLightBlue,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: Palette.dark,
    maxHeight: 100,
    marginRight: 12,
    backgroundColor: Palette.backgroundColor,
  },
  sendButton: {
    backgroundColor: Palette.mentalHealthBlue,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.mentalHealthBlue,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  sendButtonDisabled: {
    backgroundColor: Palette.mentalHealthGray,
    shadowOpacity: 0.1,
  },
  sendButtonText: {
    fontSize: 18,
  },
});

export default ChatbotPage;