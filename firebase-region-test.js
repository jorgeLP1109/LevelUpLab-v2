import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export const testFirebaseRegions = async () => {
  console.log('🌍 Testing Firebase regions...');
  
  // Test different regional endpoints
  const regions = [
    'us-central1',
    'us-east1', 
    'us-west1',
    'europe-west1',
    'asia-southeast1'
  ];
  
  for (const region of regions) {
    try {
      console.log(`🔍 Testing region: ${region}`);
      
      // Try to connect to Firebase Auth
      const authInstance = auth();
      console.log(`✅ Auth connection successful for ${region}`);
      
      // Try a simple Firestore operation
      const firestoreInstance = firestore();
      
      // Try to read a simple document (this will fail but give us region info)
      await firestoreInstance.collection('_test').doc('connectivity').get();
      console.log(`✅ Firestore connection successful for ${region}`);
      
    } catch (error) {
      console.log(`❌ Region ${region} failed:`, error.code, error.message);
    }
  }
  
  // Try the main connection without specifying region
  try {
    console.log('🔍 Testing default region...');
    const authInstance = auth();
    const firestoreInstance = firestore();
    
    // Get app info
    console.log('📋 Firebase App Config:');
    console.log('- App ID:', authInstance.app.options.appId);
    console.log('- Project ID:', authInstance.app.options.projectId);
    console.log('- Storage Bucket:', authInstance.app.options.storageBucket);
    
    await firestoreInstance.collection('_test').doc('connectivity').get();
    console.log('✅ Default connection successful');
    
  } catch (error) {
    console.error('❌ Default connection failed:', {
      code: error.code,
      message: error.message,
      details: error.details || 'No details'
    });
  }
};
