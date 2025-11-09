import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  Animated,
  PanResponder,
  Text,
} from 'react-native';
import { createThumbnail } from 'react-native-create-thumbnail';

const screenWidth = Dimensions.get('window').width;
const THUMB_COUNT = 8;
const HANDLE_WIDTH = 16;
const TIMELINE_HEIGHT = 80;
const THUMBNAIL_HEIGHT = 60;

const TrimOverlay = ({ videoUri, duration, startTime, endTime, onTrimChange, currentTime }) => {
  const [thumbnails, setThumbnails] = useState([]);
  const [leftX, setLeftX] = useState(0);
  const [rightX, setRightX] = useState(screenWidth);
  const [layoutWidth, setLayoutWidth] = useState(screenWidth);

  const minClip = 3;
  const pxPerSecond = layoutWidth / duration;

  const leftHandleAnim = useRef(new Animated.Value(0)).current;
  const rightHandleAnim = useRef(new Animated.Value(screenWidth)).current;

  useEffect(() => {
    if (!videoUri || !duration) return;

    const generateThumbnails = async () => {
      const interval = (duration * 1000) / THUMB_COUNT;
      const thumbs = [];
      for (let i = 0; i < THUMB_COUNT; i++) {
        const time = i * interval;
        try {
          const { path } = await createThumbnail({ 
            url: videoUri, 
            timeStamp: time,
            cacheName: `thumb_${i}_${Date.now()}`
          });
          thumbs.push(path);
        } catch (err) {
          console.warn('Thumbnail gen error', err);
          thumbs.push(null);
        }
      }
      setThumbnails(thumbs);
    };

    generateThumbnails();
  }, [videoUri, duration]);

  useEffect(() => {
    if (duration > 0 && layoutWidth > 0) {
      const newLeftX = (startTime / duration) * layoutWidth;
      const newRightX = (endTime / duration) * layoutWidth;
      setLeftX(newLeftX);
      setRightX(newRightX);
      leftHandleAnim.setValue(newLeftX);
      rightHandleAnim.setValue(newRightX);
    }
  }, [duration, layoutWidth, startTime, endTime]);

  const leftPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        leftHandleAnim.setOffset(leftX);
        leftHandleAnim.setValue(0);
      },
      onPanResponderMove: (_, gestureState) => {
        const newX = Math.max(
          0,
          Math.min(gestureState.dx, rightX - leftX - minClip * pxPerSecond)
        );
        leftHandleAnim.setValue(newX);
      },
      onPanResponderRelease: (_, gestureState) => {
        leftHandleAnim.flattenOffset();
        const newLeftX = Math.max(
          0,
          Math.min(leftX + gestureState.dx, rightX - minClip * pxPerSecond)
        );
        setLeftX(newLeftX);
        const newStart = newLeftX / pxPerSecond;
        onTrimChange(newStart, endTime);
      },
    })
  ).current;

  const rightPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        rightHandleAnim.setOffset(rightX);
        rightHandleAnim.setValue(0);
      },
      onPanResponderMove: (_, gestureState) => {
        const newX = Math.min(
          layoutWidth - rightX,
          Math.max(gestureState.dx, leftX - rightX + minClip * pxPerSecond)
        );
        rightHandleAnim.setValue(newX);
      },
      onPanResponderRelease: (_, gestureState) => {
        rightHandleAnim.flattenOffset();
        const newRightX = Math.min(
          layoutWidth,
          Math.max(rightX + gestureState.dx, leftX + minClip * pxPerSecond)
        );
        setRightX(newRightX);
        const newEnd = newRightX / pxPerSecond;
        onTrimChange(startTime, newEnd);
      },
    })
  ).current;

  const playheadX = duration > 0 ? (currentTime / duration) * layoutWidth : 0;

  return (
    <View
      style={styles.container}
      onLayout={(e) => setLayoutWidth(e.nativeEvent.layout.width)}
    >
      <View style={styles.thumbnailRow}>
        {thumbnails.map((thumb, i) => (
          <View key={i} style={styles.thumbnailWrapper}>
            {thumb ? (
              <Image
                source={{ uri: `file://${thumb}` }}
                style={styles.thumbnail}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.thumbnail, styles.thumbnailPlaceholder]} />
            )}
          </View>
        ))}
      </View>

      <Animated.View
        style={[
          styles.dim,
          {
            left: 0,
            width: leftHandleAnim,
          },
        ]}
      />

      <Animated.View
        style={[
          styles.dim,
          {
            left: rightHandleAnim,
            right: 0,
          },
        ]}
      />

      <Animated.View
        style={[
          styles.highlight,
          {
            left: leftHandleAnim,
            width: Animated.subtract(rightHandleAnim, leftHandleAnim),
          },
        ]}
      />

      <Animated.View
        style={[
          styles.handle,
          styles.leftHandle,
          {
            left: Animated.subtract(leftHandleAnim, HANDLE_WIDTH / 2),
          },
        ]}
        {...leftPanResponder.panHandlers}
      >
        <View style={styles.handleBar} />
      </Animated.View>

      <Animated.View
        style={[
          styles.handle,
          styles.rightHandle,
          {
            left: Animated.subtract(rightHandleAnim, HANDLE_WIDTH / 2),
          },
        ]}
        {...rightPanResponder.panHandlers}
      >
        <View style={styles.handleBar} />
      </Animated.View>

      {currentTime >= startTime && currentTime <= endTime && (
        <View
          style={[
            styles.playhead,
            {
              left: playheadX - 1,
            },
          ]}
        />
      )}

      <View style={styles.timeLabels}>
        <Text style={styles.timeLabel}>
          {formatTimeDisplay(startTime)}
        </Text>
        <Text style={styles.timeLabel}>
          {formatTimeDisplay(endTime)}
        </Text>
      </View>
    </View>
  );
};

const formatTimeDisplay = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

const styles = StyleSheet.create({
  container: {
    height: TIMELINE_HEIGHT,
    width: '100%',
    backgroundColor: '#000',
    position: 'absolute',
    bottom: 0,
    borderTopWidth: 2,
    borderTopColor: '#333',
  },
  thumbnailRow: {
    flexDirection: 'row',
    width: '100%',
    height: THUMBNAIL_HEIGHT,
  },
  thumbnailWrapper: {
    flex: 1,
    borderRightWidth: 1,
    borderRightColor: '#222',
  },
  thumbnail: {
    width: '100%',
    height: THUMBNAIL_HEIGHT,
  },
  thumbnailPlaceholder: {
    backgroundColor: '#1a1a1a',
  },
  handle: {
    position: 'absolute',
    width: HANDLE_WIDTH,
    height: THUMBNAIL_HEIGHT,
    top: 0,
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leftHandle: {
    backgroundColor: '#FFD700',
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
  },
  rightHandle: {
    backgroundColor: '#FFD700',
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  handleBar: {
    width: 3,
    height: 30,
    backgroundColor: '#FFF',
    borderRadius: 2,
  },
  highlight: {
    position: 'absolute',
    top: 0,
    height: THUMBNAIL_HEIGHT,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderTopColor: '#FFD700',
    borderBottomColor: '#FFD700',
    zIndex: 5,
  },
  dim: {
    position: 'absolute',
    top: 0,
    height: THUMBNAIL_HEIGHT,
    backgroundColor: 'rgba(0,0,0,0.7)',
    zIndex: 3,
  },
  playhead: {
    position: 'absolute',
    top: 0,
    width: 2,
    height: THUMBNAIL_HEIGHT,
    backgroundColor: '#FF0000',
    zIndex: 8,
  },
  timeLabels: {
    position: 'absolute',
    bottom: 2,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  timeLabel: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 2,
  },
});

export default TrimOverlay;
