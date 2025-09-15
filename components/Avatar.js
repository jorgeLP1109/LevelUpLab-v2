import React from 'react';
import { View, Image } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const Avatar = ({ source, size = 100, style, borderColor = '#FFD700', borderWidth = 3 }) => {
  const avatarStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    borderWidth: borderWidth,
    borderColor: borderColor,
    ...style
  };

  if (source && source.uri) {
    return (
      <Image 
        source={source}
        style={avatarStyle}
      />
    );
  }

  // Placeholder avatar con icono
  return (
    <View style={[
      avatarStyle,
      {
        backgroundColor: '#1E3A5F',
        justifyContent: 'center',
        alignItems: 'center'
      }
    ]}>
      <Ionicons name="person" size={size * 0.5} color={borderColor} />
    </View>
  );
};

export default Avatar;
