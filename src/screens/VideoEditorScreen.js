import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Alert,
  ScrollView,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import VideoPlayer from '../components/VideoPlayer';
import TrimSlider from '../components/TrimSlider';
import TextOverlay from '../components/TextOverlay';
import TrimOverlay from '../components/TrimOverlay';
import ExportService from '../services/ExportService';
import { formatTime } from '../utils/formatTime';

const VideoEditorScreen = () => {
  const [videoUri, setVideoUri] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [isTrimming, setIsTrimming] = useState(false);
  const [isAddingText, setIsAddingText] = useState(false);
  const [textOverlays, setTextOverlays] = useState([]);
  const [selectedTextOverlay, setSelectedTextOverlay] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const videoRef = useRef(null);

  useEffect(() => {
    const requestPermissions = async () => {
      if (Platform.OS === 'android') {
        try {
          const apiLevel = Platform.Version;
          let permissions = [
            PermissionsAndroid.PERMISSIONS.CAMERA,
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          ];

          if (apiLevel >= 33) {
            permissions.push(
              PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
              PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
            );
          } else {
            permissions.push(
              PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
              PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
            );
          }

          const granted = await PermissionsAndroid.requestMultiple(permissions);
          const allGranted = Object.values(granted).every(
            status => status === PermissionsAndroid.RESULTS.GRANTED
          );

          if (!allGranted) {
            console.warn('Some permissions were not granted');
            Alert.alert(
              'Permissions Required',
              'This app needs camera and storage permissions to work properly. Please grant all permissions.',
              [{ text: 'OK' }]
            );
          }
        } catch (err) {
          console.warn('Error requesting permissions:', err);
        }
      }
    };

    requestPermissions();
  }, []);

  const selectVideo = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'video',
        includeBase64: false,
        selectionLimit: 1,
      });

      if (result.assets && result.assets.length > 0) {
        const video = result.assets[0];
        if (video.uri) {
          setVideoUri(video.uri);
          setStartTime(0);
          setEndTime(duration || 0);
          setTextOverlays([]);
        }
      }
    } catch (error) {
      console.error('Error selecting video:', error);
      Alert.alert('Error', 'Failed to select video');
    }
  };

  const recordVideo = async () => {
    try {
      const result = await launchCamera({
        mediaType: 'video',
        videoQuality: 'high',
        durationLimit: 60,
      });

      if (result.assets && result.assets.length > 0) {
        const video = result.assets[0];
        if (video.uri) {
          setVideoUri(video.uri);
          setStartTime(0);
          setEndTime(duration || 0);
          setTextOverlays([]);
        }
      }
    } catch (error) {
      console.error('Error recording video:', error);
      Alert.alert('Error', 'Failed to record video');
    }
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleProgress = (data) => {
    if (isTrimming && data.currentTime >= endTime) {
      if (videoRef.current) {
        videoRef.current.seek(startTime);
        setCurrentTime(startTime);
      }
    } else {
      setCurrentTime(data.currentTime);
    }
  };

  const handleLoad = (data) => {
    setDuration(data.duration);
    setEndTime(data.duration);
  };

  const handleSeek = (time) => {
    if (videoRef.current) {
      videoRef.current.seek(time);
      setCurrentTime(time);
    }
  };

  const handleTrimChange = (start, end) => {
    setStartTime(start);
    setEndTime(end);
    
    if (currentTime < start) {
      setCurrentTime(start);
      if (videoRef.current) {
        videoRef.current.seek(start);
      }
    } else if (currentTime > end) {
      setCurrentTime(end);
      if (videoRef.current) {
        videoRef.current.seek(end);
      }
    }
  };

  const addTextOverlay = () => {
    const newOverlay = {
      id: Date.now().toString(),
      text: 'Sample Text',
      position: { x: 50, y: 50 },
      color: '#FFFFFF',
      fontSize: 24,
      textAlign: 'center',
    };
    setTextOverlays([...textOverlays, newOverlay]);
    setSelectedTextOverlay(newOverlay.id);
    setIsAddingText(false);
  };

  const updateTextOverlay = (id, updates) => {
    setTextOverlays(prevOverlays =>
      prevOverlays.map(overlay =>
        overlay.id === id ? { ...overlay, ...updates } : overlay
      )
    );
  };

  const removeTextOverlay = (id) => {
    setTextOverlays(prevOverlays => prevOverlays.filter(overlay => overlay.id !== id));
    if (selectedTextOverlay === id) {
      setSelectedTextOverlay(null);
    }
  };

  const exportVideo = async () => {
    if (!videoUri) {
      Alert.alert('Error', 'No video selected');
      return;
    }

    if (endTime - startTime < 3) {
      Alert.alert('Error', 'Video must be at least 3 seconds long');
      return;
    }

    try {
      setIsExporting(true);
      
      const outputPath = await ExportService.exportVideo(
        videoUri,
        startTime * 1000,
        endTime * 1000,
        textOverlays.map(overlay => ({
          text: overlay.text,
          position: overlay.position,
          color: overlay.color,
          fontSize: overlay.fontSize,
        }))
      );

      Alert.alert(
        'Success',
        `Video exported successfully!\n\nSaved to: ${outputPath}`,
        [
          { text: 'OK', onPress: () => console.log('OK Pressed') },
        ]
      );
    } catch (error) {
      console.error('Export failed:', error);
      Alert.alert('Error', 'Failed to export video');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.videoContainer}>
        <VideoPlayer
          ref={videoRef}
          uri={videoUri}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          onPlayPause={handlePlayPause}
          onSeek={handleSeek}
          onProgress={handleProgress}
          onLoad={handleLoad}
        />

        {/* Text Overlays */}
        {textOverlays.map(overlay => (
          <TextOverlay
            key={overlay.id}
            text={overlay.text}
            position={overlay.position}
            onUpdate={(updates) => updateTextOverlay(overlay.id, updates)}
            onRemove={() => removeTextOverlay(overlay.id)}
            color={overlay.color}
            fontSize={overlay.fontSize}
            textAlign={overlay.textAlign}
          />
        ))}

        {/* Samsung-style Trim Overlay */}
        {isTrimming && videoUri && (
          <TrimOverlay
            videoUri={videoUri}
            duration={duration}
            startTime={startTime}
            endTime={endTime}
            currentTime={currentTime}
            onTrimChange={handleTrimChange}
          />
        )}
      </View>

      <ScrollView style={styles.controlsContainer}>
        {/* Trim Controls */}
        {videoUri && (
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.button, isTrimming && styles.activeButton]}
              onPress={() => setIsTrimming(!isTrimming)}
            >
              <Text style={styles.buttonText}>Trim Video</Text>
            </TouchableOpacity>

            {isTrimming && (
              <View style={styles.trimContainer}>
                <Text style={styles.sectionTitle}>
                  Trim: {formatTime(startTime)} - {formatTime(endTime)}
                </Text>
                <Text style={styles.trimInfo}>
                  Drag the yellow handles on the video timeline to adjust trim range
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Text Overlay Controls */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.button, isAddingText && styles.activeButton]}
            onPress={() => {
              if (videoUri) {
                setIsAddingText(!isAddingText);
                if (!isAddingText) {
                  addTextOverlay();
                }
              } else {
                Alert.alert('Error', 'Please select a video first');
              }
            }}
          >
            <Text style={styles.buttonText}>
              {isAddingText ? 'Cancel Add Text' : 'Add Text'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.actionButton, styles.primaryButton]}
            onPress={selectVideo}
          >
            <Text style={styles.buttonText}>Import Video</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={recordVideo}
          >
            <Text style={styles.buttonText}>Record Video</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.exportButton, isExporting && styles.exportButtonDisabled]}
          onPress={exportVideo}
          disabled={!videoUri || isExporting}
        >
          <Text style={styles.exportButtonText}>
            {isExporting ? 'Exporting...' : 'Export Video'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  videoContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  controlsContainer: {
    flex: 1,
    backgroundColor: '#1e1e1e',
    padding: 16,
  },
  section: {
    marginBottom: 20,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    padding: 12,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#333',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  activeButton: {
    backgroundColor: '#4CAF50',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  trimContainer: {
    marginTop: 10,
  },
  trimInfo: {
    color: '#aaa',
    fontSize: 12,
    marginTop: 5,
    fontStyle: 'italic',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  primaryButton: {
    backgroundColor: '#2196F3',
  },
  secondaryButton: {
    backgroundColor: '#FF5722',
  },
  exportButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  exportButtonDisabled: {
    backgroundColor: '#666',
    opacity: 0.7,
  },
  exportButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default VideoEditorScreen;
