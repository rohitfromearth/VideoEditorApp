import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Slider from '@react-native-community/slider';
import { formatTime } from '../utils/formatTime';

const TrimSlider = ({
  source,
  minDuration = 3000,
  maxDuration = 60000,
  onTrimChange,
  onError,
}) => {
  const [startTime, setStartTime] = React.useState(0);
  const [endTime, setEndTime] = React.useState(maxDuration / 1000);

  const handleStartChange = (value) => {
    setStartTime(value);
    onTrimChange(value, endTime);
  };

  const handleEndChange = (value) => {
    setEndTime(value);
    onTrimChange(startTime, value);
  };

  if (!source) {
    return (
      <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>No video selected</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.sliderContainer}>
        <Text style={styles.label}>Start: {formatTime(startTime)}</Text>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={maxDuration / 1000}
          value={startTime}
          onValueChange={handleStartChange}
          minimumTrackTintColor="#4CAF50"
          maximumTrackTintColor="#666"
          thumbTintColor="#4CAF50"
        />
      </View>
      <View style={styles.sliderContainer}>
        <Text style={styles.label}>End: {formatTime(endTime)}</Text>
        <Slider
          style={styles.slider}
          minimumValue={minDuration / 1000}
          maximumValue={maxDuration / 1000}
          value={endTime}
          onValueChange={handleEndChange}
          minimumTrackTintColor="#4CAF50"
          maximumTrackTintColor="#666"
          thumbTintColor="#4CAF50"
        />
      </View>
      <Text style={styles.timeLabel}>
        Duration: {formatTime(endTime - startTime)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#1a1a1a',
  },
  sliderContainer: {
    marginBottom: 16,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  label: {
    color: 'white',
    fontSize: 14,
    marginBottom: 8,
  },
  timeLabel: {
    color: 'white',
    textAlign: 'center',
    marginTop: 8,
    fontSize: 16,
    fontWeight: 'bold',
  },
  placeholder: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  placeholderText: {
    color: 'white',
  },
});

export default TrimSlider;
