import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

/**
 * Comprehensive Firebase debugging test for React Native
 * This file contains utilities to diagnose Firebase connectivity issues
 */

export const runComprehensiveFirebaseTest = async () => {
  console.log('🔍 ===== COMPREHENSIVE FIREBASE DEBUG TEST =====');
  
  const results = {
    initialization: { status: 'unknown', details: {} },
    authentication: { status: 'unknown', details: {} },
    firestore: { status: 'unknown', details: {} },
    connectivity: { status: 'unknown', details: {} },
    permissions: { status: 'unknown', details: {} }
  };

  // 1. Test Firebase Initialization
  try {
    console.log('🚀 Testing Firebase Initialization...');
    
    // Test Auth instance
    const authInstance = auth();
    results.initialization.details.auth = {
      available: !!authInstance,
      appName: authInstance?.app?.name || 'unknown'
    };
    
    // Test Firestore instance
    const firestoreInstance = firestore();
    results.initialization.details.firestore = {
      available: !!firestoreInstance,
      appName: firestoreInstance?.app?.name || 'unknown'
    };
    
    results.initialization.status = 'success';
    console.log('✅ Firebase Initialization: SUCCESS');
    
  } catch (error) {
    console.error('❌ Firebase Initialization: ERROR', error.message);
    results.initialization.status = 'error';
    results.initialization.error = error.message;
  }

  // 2. Test Authentication State
  try {
    console.log('🔐 Testing Authentication State...');
    
    const currentUser = auth().currentUser;
    results.authentication.details = {
      isAuthenticated: !!currentUser,
      uid: currentUser?.uid || null,
      email: currentUser?.email || null,
      displayName: currentUser?.displayName || null
    };
    
    results.authentication.status = 'success';
    console.log('✅ Authentication State:', currentUser ? `Logged in as ${currentUser.email}` : 'No user logged in');
    
  } catch (error) {
    console.error('❌ Authentication State: ERROR', error.message);
    results.authentication.status = 'error';
    results.authentication.error = error.message;
  }

  // 3. Test Basic Firestore Configuration
  try {
    console.log('🗃️ Testing Firestore Configuration...');
    
    const db = firestore();
    
    // Try to set Firestore settings (this might fail if already set)
    try {
      db.settings({
        ignoreUndefinedProperties: true,
        host: 'firestore.googleapis.com',
        ssl: true,
        cacheSizeBytes: firestore.CACHE_SIZE_UNLIMITED,
      });
      console.log('⚙️ Firestore settings applied successfully');
    } catch (settingsError) {
      console.log('⚠️ Firestore settings already applied or failed:', settingsError.message);
    }
    
    results.firestore.status = 'success';
    console.log('✅ Firestore Configuration: SUCCESS');
    
  } catch (error) {
    console.error('❌ Firestore Configuration: ERROR', error.message);
    results.firestore.status = 'error';
    results.firestore.error = error.message;
  }

  // 4. Test Basic Connectivity (Read Operation)
  try {
    console.log('🌐 Testing Basic Connectivity (Read)...');
    
    const db = firestore();
    const testCollection = db.collection('_connectivity_test');
    const testDoc = testCollection.doc('test_read');
    
    // Simple read operation
    const docSnapshot = await testDoc.get();
    
    results.connectivity.details.read = {
      exists: docSnapshot.exists(),
      fromCache: docSnapshot.metadata?.fromCache || false,
      hasPendingWrites: docSnapshot.metadata?.hasPendingWrites || false
    };
    
    console.log('✅ Basic Read Operation: SUCCESS');
    console.log('   Document exists:', docSnapshot.exists());
    console.log('   From cache:', docSnapshot.metadata?.fromCache);
    
  } catch (error) {
    console.error('❌ Basic Connectivity (Read): ERROR', error.code, error.message);
    results.connectivity.status = 'error';
    results.connectivity.error = error.message;
    results.connectivity.errorCode = error.code;
  }

  // 5. Test Write Permissions (only if authenticated)
  if (results.authentication.details.isAuthenticated) {
    try {
      console.log('✍️ Testing Write Permissions...');
      
      const db = firestore();
      const testCollection = db.collection('_connectivity_test');
      const testDoc = testCollection.doc(`test_write_${Date.now()}`);
      
      // Simple write operation
      const testData = {
        message: 'Firebase connectivity test',
        timestamp: new Date(),
        uid: auth().currentUser.uid,
        testType: 'connectivity'
      };
      
      await testDoc.set(testData);
      console.log('✅ Write Operation: SUCCESS');
      
      // Verify the write
      const writeCheck = await testDoc.get();
      if (writeCheck.exists()) {
        console.log('✅ Write Verification: SUCCESS');
        
        // Clean up the test document
        await testDoc.delete();
        console.log('🗑️ Test document cleaned up');
        
        results.permissions.status = 'success';
        results.permissions.details = { write: true, read: true };
      } else {
        throw new Error('Document was not found after writing');
      }
      
    } catch (error) {
      console.error('❌ Write Permissions: ERROR', error.code, error.message);
      results.permissions.status = 'error';
      results.permissions.error = error.message;
      results.permissions.errorCode = error.code;
    }
  } else {
    console.log('⏭️ Skipping Write Permissions test (no authenticated user)');
    results.permissions.status = 'skipped';
    results.permissions.details = { reason: 'Not authenticated' };
  }

  // Set overall connectivity status
  if (results.connectivity.status !== 'error' && results.permissions.status !== 'error') {
    results.connectivity.status = 'success';
  }

  // 6. Final Summary
  console.log('📊 ===== TEST RESULTS SUMMARY =====');
  Object.entries(results).forEach(([test, result]) => {
    const status = result.status === 'success' ? '✅' : result.status === 'error' ? '❌' : '⏭️';
    console.log(`${status} ${test.toUpperCase()}: ${result.status.toUpperCase()}`);
    if (result.error) {
      console.log(`   Error: ${result.error}`);
      if (result.errorCode) {
        console.log(`   Code: ${result.errorCode}`);
      }
    }
  });

  // Overall status
  const hasErrors = Object.values(results).some(r => r.status === 'error');
  const overallStatus = hasErrors ? 'ISSUES DETECTED' : 'ALL TESTS PASSED';
  console.log(`\n🎯 OVERALL STATUS: ${hasErrors ? '❌' : '✅'} ${overallStatus}`);

  return {
    overallStatus: hasErrors ? 'error' : 'success',
    results,
    summary: Object.fromEntries(
      Object.entries(results).map(([key, value]) => [key, value.status])
    )
  };
};

/**
 * Test specific error scenarios and provide solutions
 */
export const diagnoseCommonFirebaseIssues = async () => {
  console.log('🔧 ===== DIAGNOSING COMMON FIREBASE ISSUES =====');
  
  const issues = [];
  
  try {
    // Check if Firebase is properly configured
    const auth_instance = auth();
    const firestore_instance = firestore();
    
    // Test 1: Check if google-services.json is properly configured
    try {
      const appOptions = auth_instance.app.options;
      if (!appOptions.projectId) {
        issues.push({
          issue: 'Missing Project ID',
          solution: 'Ensure google-services.json is properly placed in android/app/ directory',
          severity: 'high'
        });
      }
    } catch (error) {
      issues.push({
        issue: 'Firebase Configuration Error',
        solution: 'Check google-services.json file and Firebase SDK installation',
        severity: 'critical'
      });
    }
    
    // Test 2: Check authentication state
    const currentUser = auth().currentUser;
    if (!currentUser) {
      issues.push({
        issue: 'No Authenticated User',
        solution: 'User must be logged in to perform Firestore operations with your security rules',
        severity: 'medium'
      });
    }
    
    // Test 3: Check network connectivity
    try {
      const db = firestore();
      const testRef = db.collection('_diagnostic').doc('network_test');
      await testRef.get();
    } catch (error) {
      if (error.code === 'unavailable') {
        issues.push({
          issue: 'Network Connectivity Problem',
          solution: 'Check internet connection and firewall settings',
          severity: 'high'
        });
      } else if (error.code === 'permission-denied') {
        issues.push({
          issue: 'Firestore Permission Denied',
          solution: 'Check Firestore security rules and ensure user is authenticated',
          severity: 'high'
        });
      }
    }
    
  } catch (globalError) {
    issues.push({
      issue: 'Global Firebase Error',
      solution: 'Reinstall Firebase SDK and check project configuration',
      severity: 'critical'
    });
  }
  
  // Report findings
  if (issues.length === 0) {
    console.log('✅ No common issues detected');
  } else {
    console.log(`⚠️ Found ${issues.length} potential issues:`);
    issues.forEach((issue, index) => {
      const severity_icon = issue.severity === 'critical' ? '🚨' : 
                           issue.severity === 'high' ? '⚠️' : 'ℹ️';
      console.log(`${severity_icon} ${index + 1}. ${issue.issue}`);
      console.log(`   Solution: ${issue.solution}`);
    });
  }
  
  return issues;
};

/**
 * Quick connectivity test - simplified version
 */
export const quickConnectivityTest = async () => {
  console.log('⚡ Quick Firebase Connectivity Test...');
  
  try {
    const db = firestore();
    const testRef = db.collection('_quick_test').doc('connectivity');
    
    // Try a simple read
    const snapshot = await testRef.get();
    console.log('✅ Quick test: Firebase is reachable');
    return true;
    
  } catch (error) {
    console.error('❌ Quick test failed:', error.code, error.message);
    return false;
  }
};

// Export for use in React Native components
export default {
  runComprehensiveFirebaseTest,
  diagnoseCommonFirebaseIssues,
  quickConnectivityTest
};
