import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, PanResponder, Animated } from 'react-native';

const TextOverlay = ({
  text,
  position,
  onUpdate,
  onRemove,
  color = '#FFFFFF',
  fontSize = 24,
  textAlign = 'center',
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(text);
  const pan = new Animated.ValueXY({ x: position.x, y: position.y });

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event(
      [null, { dx: pan.x, dy: pan.y }],
      { useNativeDriver: false }
    ),
    onPanResponderRelease: (_, gestureState) => {
      onUpdate({
        position: {
          x: position.x + gestureState.dx,
          y: position.y + gestureState.dy,
        },
      });
      pan.setOffset({
        x: position.x + gestureState.dx,
        y: position.y + gestureState.dy,
      });
      pan.setValue({ x: 0, y: 0 });
    },
  });

  const handleTextUpdate = () => {
    onUpdate({ text: editedText });
    setIsEditing(false);
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateX: position.x }, { translateY: position.y }],
        },
      ]}
      {...panResponder.panHandlers}
    >
      {isEditing ? (
        <View style={styles.editContainer}>
          <TextInput
            style={[styles.input, { color, fontSize, textAlign }]}
            value={editedText}
            onChangeText={setEditedText}
            autoFocus
            onBlur={handleTextUpdate}
            onSubmitEditing={handleTextUpdate}
          />
          <TouchableOpacity
            style={styles.removeButton}
            onPress={onRemove}
          >
            <Text style={styles.removeButtonText}>×</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          onPress={() => setIsEditing(true)}
          onLongPress={() => onRemove()}
          delayLongPress={1000}
        >
          <Text style={[styles.text, { color, fontSize, textAlign }]}>
            {text}
          </Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    padding: 8,
    zIndex: 1000,
  },
  editContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 4,
    padding: 4,
  },
  input: {
    flex: 1,
    padding: 8,
    color: 'white',
    minWidth: 100,
  },
  text: {
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  removeButton: {
    padding: 4,
  },
  removeButtonText: {
    color: 'white',
    fontSize: 20,
    lineHeight: 20,
  },
});

export default TextOverlay;
