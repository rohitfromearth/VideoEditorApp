# Red Cap Video Trim

A React Native video editing application for Android that allows users to import, record, trim, and export videos with text overlays. Built with modern React Native architecture and optimized for Android devices.

## Features

- 📹 **Video Import/Recording**: Select videos from gallery or record new ones using device camera
- ✂️ **Advanced Video Trimming**: Samsung-style timeline interface with thumbnail previews
- 📝 **Text Overlays**: Add, position, and customize text overlays on videos
- 🎬 **Real-time Preview**: Live video playback with trim preview functionality
- 💾 **Video Export**: Export trimmed videos with applied edits to device storage
- 🔒 **Permission Management**: Automatic handling of camera, storage, and media permissions
- 📱 **Android Optimized**: Supports Android API 21+ with modern permission system (API 33+)

## Prerequisites

- **Node.js**: v18 or later (as specified in package.json)
- **React Native CLI**: Latest version
- **Android Studio**: With Android SDK
- **Android Device/Emulator**: API level 21 or higher
- **Java Development Kit**: JDK 11 or later

## Installation

1. **Clone and navigate to project**:
   ```bash
   git clone <repository-url>
   cd VideoEditorApp
   ```

2. **Install dependencies**:
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Android Setup**:
   ```bash
   cd android
   ./gradlew clean
   cd ..
   ```

## Running the Application

1. **Start Metro bundler**:
   ```bash
   npm start
   # or
   yarn start
   ```

2. **Run on Android**:
   ```bash
   npm run android
   # or
   yarn android
   ```

3. **Build release APK**:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

## Usage Instructions

### 1. Video Selection
- **Import Video**: Tap "Import Video" to select from device gallery
- **Record Video**: Tap "Record Video" to capture new footage (max 60 seconds)

### 2. Video Trimming
- Tap "Trim Video" to activate trimming mode
- Drag yellow handles on the thumbnail timeline to set start/end points
- Minimum clip duration: 3 seconds
- Real-time preview shows selected portion

### 3. Text Overlays
- Tap "Add Text" to create a new text overlay
- Drag text to reposition on video
- Tap text to edit content
- Customize color, size, and alignment
- Remove by tapping the overlay's remove button

### 4. Video Export
- Tap "Export Video" to process and save
- Exported videos saved to Downloads folder
- Progress indicator shows export status
- Automatic media store scanning for gallery visibility

## Project Architecture

```
VideoEditorApp/
├── src/
│   ├── components/
│   │   ├── VideoPlayer.js      # Video playback with controls
│   │   ├── TrimSlider.js       # Basic trim slider component
│   │   ├── TrimOverlay.js      # Advanced Samsung-style trim interface
│   │   └── TextOverlay.js      # Draggable text overlay component
│   ├── screens/
│   │   ├── HomeScreen.js       # Landing screen
│   │   └── VideoEditorScreen.js # Main editing interface
│   ├── services/
│   │   └── ExportService.js    # Video processing and export logic
│   ├── navigation/
│   │   └── AppNavigator.js     # React Navigation setup
│   └── utils/
│       └── formatTime.js       # Time formatting utilities
├── android/                    # Android-specific code and configuration
└── package.json               # Dependencies and scripts
```

## Third-Party Libraries

### Core Dependencies
- **`react`** (19.1.0): Core React library
- **`react-native`** (0.81.0): React Native framework

### Navigation & UI
- **`@react-navigation/native`** (^7.1.19): Navigation framework
- **`@react-navigation/native-stack`** (^7.6.2): Stack navigator
- **`@react-navigation/stack`** (^7.6.3): Stack navigator with gestures
- **`react-native-safe-area-context`** (^5.5.2): Safe area handling
- **`react-native-screens`** (^4.4.0): Native screen optimization

### Video & Media
- **`react-native-video`** (^6.17.0): Video playback component
- **`react-native-video-trim`** (^6.0.10): Native video trimming functionality
- **`react-native-image-picker`** (^8.2.1): Camera and gallery access
- **`react-native-create-thumbnail`** (^2.1.1): Video thumbnail generation

### Interactions & Animations
- **`react-native-gesture-handler`** (^2.29.1): Advanced gesture handling
- **`@react-native-community/slider`** (^5.1.1): Slider components

### File System
- **`react-native-fs`** (^2.20.0): File system operations and path management

### Development Tools
- **`@babel/core`** (^7.25.2): JavaScript compiler
- **`eslint`** (^8.19.0): Code linting
- **`jest`** (^29.6.3): Testing framework
- **`prettier`** (2.8.8): Code formatting
- **`typescript`** (^5.8.3): TypeScript support

## Known Limitations

### Video Processing
- **Native Module Dependency**: Video trimming relies on `react-native-video-trim` native module
- **Fallback Behavior**: If native trimming fails, app copies original file as fallback
- **Export Format**: Currently exports only MP4 format
- **Text Overlay Export**: Text overlays are not applied to exported video (display-only)

### Performance
- **Large File Handling**: Performance may degrade with videos >100MB
- **Thumbnail Generation**: May be slow for long videos (>5 minutes)
- **Memory Usage**: High memory consumption during video processing

### Platform Support
- **Android Only**: Currently optimized for Android (iOS support not implemented)
- **API Level**: Minimum Android API 21 required
- **Permission Handling**: Different behavior on Android 13+ (API 33+)

### UI/UX Limitations
- **Screen Size**: Text overlay positioning may need adjustment on different screen sizes
- **Orientation**: Optimized for portrait mode only
- **Accessibility**: Limited accessibility features implemented

### Export Limitations
- **Processing Time**: Export time depends on video length and device performance
- **Quality**: No quality selection options (uses original video quality)
- **Batch Processing**: Single video processing only (no batch operations)

## Troubleshooting

### Build Issues
- Clean and rebuild: `cd android && ./gradlew clean && cd .. && npm run android`
- Clear Metro cache: `npx react-native start --reset-cache`
- Clear node modules: `rm -rf node_modules && npm install`

### Permission Issues
- Ensure all permissions are granted in device settings
- For Android 13+, grant "Photos and videos" permission
- Camera permission required for video recording

### Video Export Issues
- Check available storage space
- Verify video file is not corrupted
- Try with shorter video clips first

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
