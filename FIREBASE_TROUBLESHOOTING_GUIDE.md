# Firebase Troubleshooting Guide for React Native

Based on your logs, here are the main issues and step-by-step solutions:

## 🔍 Issues Identified

1. **FieldValue.serverTimestamp() Error** ✅ FIXED
2. **Permission Denied Errors**
3. **Connection Test Failures**
4. **Authentication vs Operations Mismatch**

## ✅ Already Fixed Issues

### 1. FieldValue.serverTimestamp() Error
**Status:** FIXED ✅
**What was fixed:**
- Replaced `firestore().FieldValue.serverTimestamp()` with `new Date()` in:
  - `screens/DiagnosticScreen.js` line 127
  - `screens/FirebaseTestScreen.js` line 41

## 🔧 Remaining Issues to Fix

### 2. Permission Denied Errors

**Symptoms:**
```
❌ Error en escritura con firestoreOperation: The caller does not have permission to execute the specified operation.
```

**Root Cause:** Even though your Firestore rules are permissive, the operations are still being denied.

**Solutions to Try (in order):**

#### Option A: Ensure User is Properly Authenticated
```javascript
// Add this debug code to check authentication status
const user = auth().currentUser;
console.log('Current User:', {
  uid: user?.uid,
  email: user?.email,
  isAnonymous: user?.isAnonymous,
  emailVerified: user?.emailVerified
});
```

#### Option B: Try Anonymous Authentication (for testing)
```javascript
import auth from '@react-native-firebase/auth';

// Add this to your app initialization
const signInAnonymously = async () => {
  try {
    await auth().signInAnonymously();
    console.log('User signed in anonymously');
  } catch (error) {
    console.error('Anonymous sign in failed:', error);
  }
};

// Call this before any Firestore operations
signInAnonymously();
```

#### Option C: Verify Project Configuration
1. Check that your `android/app/google-services.json` matches your Firebase project
2. Ensure the package name in `google-services.json` matches your `android/app/build.gradle`

### 3. Connection Test Failures

**Symptoms:**
```
❌ Prueba de conectividad falló
```

**Solutions:**

#### Option A: Check Network Configuration
```javascript
// Add to your firebase-config.js
const configureFirebase = async () => {
  // ... existing code ...
  
  // Add network debugging
  console.log('Network State Check:');
  try {
    const response = await fetch('https://www.google.com', { method: 'HEAD' });
    console.log('Internet connectivity: OK');
  } catch (error) {
    console.error('Internet connectivity: FAILED', error);
  }
  
  // Add Firestore host check
  try {
    const response = await fetch('https://firestore.googleapis.com', { method: 'HEAD' });
    console.log('Firestore host reachable: OK');
  } catch (error) {
    console.error('Firestore host reachable: FAILED', error);
  }
};
```

#### Option B: Update Firestore Settings
```javascript
// In your firebase-firestore-config.js, try these alternative settings:
export const initializeFirestore = () => {
  console.log('🌍 Inicializando Firestore con configuración específica...');
  
  try {
    const db = firestore();
    
    // Try more permissive settings
    db.settings({
      ignoreUndefinedProperties: true,
      // Remove specific host to let Firebase choose
      // host: 'firestore.googleapis.com', 
      ssl: true,
      // Try smaller cache size
      cacheSizeBytes: 1048576, // 1MB instead of unlimited
    });
    
    console.log('✅ Firestore configurado correctamente');
    return db;
  } catch (error) {
    console.error('❌ Error configurando Firestore:', error);
    throw error;
  }
};
```

## 🧪 Testing Your Fixes

### Step 1: Use the New Debug Test
```javascript
import { runComprehensiveFirebaseTest } from './firebase-debug-test';

// Add this to a test button in your app
const testFirebase = async () => {
  const results = await runComprehensiveFirebaseTest();
  console.log('Test results:', results);
};
```

### Step 2: Check Authentication Status
```javascript
import auth from '@react-native-firebase/auth';

const checkAuth = () => {
  const user = auth().currentUser;
  if (user) {
    console.log('✅ User is authenticated:', user.email);
    return true;
  } else {
    console.log('❌ User is not authenticated');
    return false;
  }
};
```

### Step 3: Test Simple Operations
```javascript
import firestore from '@react-native-firebase/firestore';

const testSimpleFirestore = async () => {
  try {
    const db = firestore();
    
    // Test 1: Simple read
    console.log('Testing read...');
    const doc = await db.collection('_test').doc('simple_test').get();
    console.log('✅ Read test passed');
    
    // Test 2: Simple write (only if authenticated)
    if (auth().currentUser) {
      console.log('Testing write...');
      await db.collection('_test').doc('simple_test').set({
        message: 'test',
        timestamp: new Date(),
        uid: auth().currentUser.uid
      });
      console.log('✅ Write test passed');
    }
    
  } catch (error) {
    console.error('❌ Firestore test failed:', error.code, error.message);
  }
};
```

## 🚨 Emergency Fixes

### If Nothing Works - Reset Firebase Connection
1. **Clean and rebuild:**
   ```bash
   cd android
   ./gradlew clean
   cd ..
   npx react-native run-android
   ```

2. **Reset Firestore cache:**
   ```javascript
   import firestore from '@react-native-firebase/firestore';
   
   const resetFirestoreCache = async () => {
     try {
       await firestore().clearPersistence();
       console.log('Firestore cache cleared');
     } catch (error) {
       console.log('Cache clear failed (app must be restarted)');
     }
   };
   ```

3. **Test with Firebase Emulator (for development):**
   ```javascript
   if (__DEV__) {
     firestore().useEmulator('localhost', 8080);
   }
   ```

## 📋 Next Steps

1. **Apply the authentication fix** (Option B above)
2. **Test with the new debug script**
3. **Check the logs for specific error codes**
4. **If still failing, try the network configuration check**

## 🔍 How to Use This Guide

1. Start with the authentication fixes (most likely cause)
2. Use the debug test script to identify specific issues
3. Apply solutions based on the error codes you see
4. Test each fix individually

## 📞 Need More Help?

If issues persist, run this command and share the output:
```javascript
import { runComprehensiveFirebaseTest, diagnoseCommonFirebaseIssues } from './firebase-debug-test';

const fullDiagnosis = async () => {
  console.log('=== FULL FIREBASE DIAGNOSIS ===');
  await runComprehensiveFirebaseTest();
  await diagnoseCommonFirebaseIssues();
};
```

This will give us detailed information about what's happening with your Firebase connection.
