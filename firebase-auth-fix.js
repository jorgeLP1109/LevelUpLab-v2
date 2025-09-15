import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

/**
 * Quick Firebase Authentication Fix
 * This file provides quick fixes for Firebase authentication issues
 */

/**
 * Sign in anonymously for testing purposes
 * This bypasses email/password authentication temporarily
 */
export const signInAnonymouslyForTesting = async () => {
  console.log('🔐 Attempting anonymous sign-in for testing...');
  
  try {
    // Check if user is already signed in
    const currentUser = auth().currentUser;
    if (currentUser) {
      console.log('✅ User already signed in:', {
        uid: currentUser.uid,
        email: currentUser.email || 'anonymous',
        isAnonymous: currentUser.isAnonymous
      });
      return currentUser;
    }
    
    // Sign in anonymously
    const userCredential = await auth().signInAnonymously();
    const user = userCredential.user;
    
    console.log('✅ Anonymous sign-in successful:', {
      uid: user.uid,
      isAnonymous: user.isAnonymous
    });
    
    // Test Firestore access immediately after sign-in
    await testFirestoreAccessAfterAuth(user);
    
    return user;
    
  } catch (error) {
    console.error('❌ Anonymous sign-in failed:', error.code, error.message);
    throw error;
  }
};

/**
 * Test Firestore access immediately after authentication
 */
const testFirestoreAccessAfterAuth = async (user) => {
  console.log('🧪 Testing Firestore access after authentication...');
  
  try {
    const db = firestore();
    const testDoc = db.collection('_auth_test').doc(`test_${user.uid}`);
    
    // Write test
    await testDoc.set({
      message: 'Authentication test',
      timestamp: new Date(),
      uid: user.uid,
      userIsAnonymous: user.isAnonymous
    });
    
    console.log('✅ Firestore write test passed after authentication');
    
    // Read test
    const snapshot = await testDoc.get();
    if (snapshot.exists()) {
      console.log('✅ Firestore read test passed after authentication');
      console.log('   Data:', snapshot.data());
      
      // Clean up
      await testDoc.delete();
      console.log('🧹 Test document cleaned up');
    } else {
      console.log('⚠️ Document read failed after write');
    }
    
  } catch (error) {
    console.error('❌ Firestore test failed after authentication:', error.code, error.message);
  }
};

/**
 * Check current authentication status with detailed info
 */
export const checkAuthenticationStatus = () => {
  console.log('🔍 Checking authentication status...');
  
  const user = auth().currentUser;
  
  if (user) {
    const userInfo = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      isAnonymous: user.isAnonymous,
      emailVerified: user.emailVerified,
      creationTime: user.metadata?.creationTime,
      lastSignInTime: user.metadata?.lastSignInTime
    };
    
    console.log('✅ User is authenticated:', userInfo);
    return { isAuthenticated: true, user: userInfo };
    
  } else {
    console.log('❌ No user is currently authenticated');
    return { isAuthenticated: false, user: null };
  }
};

/**
 * Force sign out and clean up
 */
export const forceSignOut = async () => {
  console.log('🚪 Signing out current user...');
  
  try {
    await auth().signOut();
    console.log('✅ User signed out successfully');
  } catch (error) {
    console.error('❌ Sign out failed:', error.message);
  }
};

/**
 * Complete authentication fix process
 * This is the main function you should call
 */
export const applyAuthenticationFix = async () => {
  console.log('🔧 ===== APPLYING AUTHENTICATION FIX =====');
  
  try {
    // Step 1: Check current status
    const authStatus = checkAuthenticationStatus();
    
    // Step 2: If not authenticated, sign in anonymously
    if (!authStatus.isAuthenticated) {
      console.log('🔐 No user authenticated, attempting anonymous sign-in...');
      await signInAnonymouslyForTesting();
    } else {
      console.log('✅ User already authenticated, testing Firestore access...');
      await testFirestoreAccessAfterAuth(auth().currentUser);
    }
    
    console.log('🎉 Authentication fix completed successfully!');
    return { success: true };
    
  } catch (error) {
    console.error('❌ Authentication fix failed:', error.message);
    return { success: false, error: error.message };
  }
};

// Export for easy use in React Native components
export default {
  applyAuthenticationFix,
  signInAnonymouslyForTesting,
  checkAuthenticationStatus,
  forceSignOut
};
