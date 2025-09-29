import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
// import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
// import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { auth } from '../database/firebase';
import { Palette } from '../utils/palette';
import { buildApiUrl } from '../config/api';
// import { isWeb, checkGooglePlayServices } from '../config/googleSignIn';

const SignInPage = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Check if email is verified
      if (!userCredential.user.emailVerified) {
        console.log('email not verified:');
        Alert.alert(
          'Email Not Verified',
          'Please check your email and click the verification link before signing in.',
          [{ text: 'OK' }]
        );
        await signOut(auth); // Sign out unverified user
        return;
      }
      
      // Ensure user exists in backend database
      try {
        console.log('redirecting to backend api:' + userCredential.user.email);
        const hardcodedUrl = `https://5000-cs-608423424709-default.cs-asia-southeast1-fork.cloudshell.dev/user/profile?email=${userCredential.user.email}`;
        console.log('Using HARDCODED URL:', hardcodedUrl);
        const response = await fetch(hardcodedUrl);
        const result = await response.json();
        console.log('Backend user profile:', result);
        
        if (result.status === 'success') {
          console.log('User successfully created/found in backend:', result.data);
        }
      } catch (backendError) {
        console.log('Backend user creation error (non-critical):', backendError);
        Alert.alert('Warning', 'Connected to app but backend services may be limited. Please ensure backend server is running.');
      }
      
      navigation.replace('Home');
    } catch (error) {
      Alert.alert('Sign In Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Temporarily commented out Google Sign-In
  // const handleGoogleSignIn = async () => {
  //   setLoading(true);
  //   try {
  //     let userEmail = null;
  //     
  //     if (isWeb) {
  //       const provider = new GoogleAuthProvider();
  //       const result = await signInWithPopup(auth, provider);
  //       userEmail = result.user.email;
  //     } else {
  //       const hasPlayServices = await checkGooglePlayServices();
  //       if (!hasPlayServices) {
  //         Alert.alert('Error', 'Google Play Services not available');
  //         return;
  //       }

  //       await GoogleSignin.hasPlayServices();
  //       const userInfo = await GoogleSignin.signIn();
  //       userEmail = userInfo.user.email;
  //       
  //       // You can use the userInfo to sign in with Firebase
  //     }
  //     
  //     // Ensure user exists in backend database
  //     if (userEmail) {
  //       try {
  //         const response = await fetch(`http://localhost:5000/user/profile?email=${userEmail}`);
  //         const result = await response.json();
  //         console.log('Backend user profile:', result);
  //       } catch (backendError) {
  //         console.log('Backend user creation error (non-critical):', backendError);
  //       }
  //     }
  //     
  //     navigation.replace('Home');
  //   } catch (error) {
  //     console.log('Google Sign In Error:', error);
  //     Alert.alert('Google Sign In Failed', error.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Sign in to continue your journey</Text>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor={Palette.darkHint}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholderTextColor={Palette.darkHint}
          />

          <TouchableOpacity
            style={styles.signInButton}
            onPress={handleEmailSignIn}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Palette.mentalHealthWhite} />
            ) : (
              <Text style={styles.signInButtonText}>Sign In</Text>
            )}
          </TouchableOpacity>

          {/* Temporarily commented out Google Sign-In button */}
          {/* <TouchableOpacity
            style={styles.googleButton}
            onPress={handleGoogleSignIn}
            disabled={loading}
          >
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          </TouchableOpacity> */}

          <TouchableOpacity
            style={styles.signUpLink}
            onPress={() => navigation.navigate('SignUp')}
          >
            <Text style={styles.signUpLinkText}>
              Don't have an account? <Text style={styles.signUpLinkBold}>Sign Up</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.backgroundColor,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Palette.dark,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Palette.darkHint,
    textAlign: 'center',
    marginBottom: 40,
  },
  form: {
    gap: 16,
  },
  input: {
    backgroundColor: Palette.white0,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Palette.dark,
    borderWidth: 1,
    borderColor: Palette.white2,
  },
  signInButton: {
    backgroundColor: Palette.mentalHealthBlue,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  signInButtonText: {
    color: Palette.mentalHealthWhite,
    fontSize: 16,
    fontWeight: '600',
  },
  googleButton: {
    backgroundColor: Palette.white0,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.white2,
  },
  googleButtonText: {
    color: Palette.dark,
    fontSize: 16,
    fontWeight: '600',
  },
  signUpLink: {
    alignItems: 'center',
    marginTop: 20,
  },
  signUpLinkText: {
    color: Palette.darkHint,
    fontSize: 14,
  },
  signUpLinkBold: {
    color: Palette.mentalHealthBlue,
    fontWeight: '600',
  },
});

export default SignInPage;