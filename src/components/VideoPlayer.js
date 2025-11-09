import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import Video from 'react-native-video';
import Slider from '@react-native-community/slider';
import { formatTime } from '../utils/formatTime';

const VideoPlayer = forwardRef(({
  uri,
  isPlaying,
  currentTime,
  duration,
  onPlayPause,
  onSeek,
  onProgress,
  onLoad,
}, ref) => {
  const videoRef = useRef(null);

  useImperativeHandle(ref, () => ({
    seek: (time) => {
      if (videoRef.current) {
        videoRef.current.seek(time);
      }
    },
  }));

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.seek(currentTime);
      }
    }
  }, [currentTime, isPlaying]);

  if (!uri) {
    return (
      <View style={[styles.container, styles.placeholderContainer]}>
        <Text style={styles.placeholderText}>No video selected</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Video
        ref={videoRef}
        source={{ uri }}
        style={styles.video}
        paused={!isPlaying}
        onProgress={onProgress}
        onLoad={onLoad}
        resizeMode="contain"
      />
      <View style={styles.controls}>
        <TouchableOpacity onPress={onPlayPause} style={styles.playButton}>
          <Text style={styles.playButtonText}>
            {isPlaying ? '❚❚' : '▶'}
          </Text>
        </TouchableOpacity>
        <Text style={styles.timeText}>
          {formatTime(currentTime)} / {formatTime(duration)}
        </Text>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={duration || 1}
          value={currentTime}
          onSlidingComplete={onSeek}
          minimumTrackTintColor="#FFFFFF"
          maximumTrackTintColor="#000000"
          thumbTintColor="#FFFFFF"
        />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#000',
    aspectRatio: 16 / 9,
    justifyContent: 'center',
  },
  placeholderContainer: {
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#fff',
    fontSize: 16,
  },
  video: {
    flex: 1,
  },
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  playButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonText: {
    color: '#fff',
    fontSize: 24,
  },
  timeText: {
    color: '#fff',
    width: 100,
    textAlign: 'center',
  },
  slider: {
    flex: 1,
    height: 40,
  },
});

export default VideoPlayer;
