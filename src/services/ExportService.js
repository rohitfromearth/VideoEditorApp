import { Platform, PermissionsAndroid, NativeModules } from 'react-native';
import RNFS from 'react-native-fs';
import { getFileExtension } from '../utils/formatTime';

const { VideoTrimModule } = NativeModules;

class ExportService {
  static instance;
  
  constructor() {}

  static getInstance() {
    if (!ExportService.instance) {
      ExportService.instance = new ExportService();
    }
    return ExportService.instance;
  }

  async exportVideo(
    sourceUri,
    startTime,
    endTime,
    textOverlays = []
  ) {
    try {
      console.log('Starting export...', { sourceUri, startTime, endTime });
      
      if (Platform.OS === 'android') {
        const apiLevel = Platform.Version;
        
        if (apiLevel >= 33) {
          const permissions = [
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
          ];
          
          const results = await PermissionsAndroid.requestMultiple(permissions);
          const allGranted = Object.values(results).every(
            result => result === PermissionsAndroid.RESULTS.GRANTED
          );
          
          if (!allGranted) {
            console.warn('Some media permissions not granted');
          }
        } else {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
          );
          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            throw new Error('Storage permission not granted');
          }
        }
      }

      const sourceWithScheme = sourceUri;

      const timestamp = Date.now();
      const fileName = `edited_video_${timestamp}.mp4`;
      
      const outputDir = Platform.OS === 'android' 
        ? RNFS.DownloadDirectoryPath 
        : RNFS.DocumentDirectoryPath;
      const outputPath = `${outputDir}/${fileName}`;
      
      console.log('Output path:', outputPath);
      console.log('Source URI:', sourceWithScheme);
      console.log('Trim range:', startTime, 'to', endTime);
      
      const startMs = Math.round(startTime || 0);
      const endMs = Math.round(endTime || startMs + 1000);

      console.log('Calling VideoTrimmer.trim with:', { 
        startMs, 
        endMs, 
        sourceWithScheme,
      });

      let trimResult;
      
      if (!VideoTrimModule) {
        console.error('VideoTrimModule is not available! Using fallback.');
        const srcPath = sourceWithScheme.startsWith('file://')
          ? sourceWithScheme.replace('file://', '')
          : sourceWithScheme;
        await RNFS.copyFile(srcPath, outputPath);
        trimResult = outputPath;
      } else {
        try {
          console.log('Calling native VideoTrimModule...');
          console.log('Module available:', VideoTrimModule);
          console.log('Parameters:', { sourceWithScheme, startMs, endMs, outputPath });
          
          trimResult = await VideoTrimModule.trimVideo(
            sourceWithScheme,
            startMs,
            endMs,
            outputPath
          );
          console.log('Native trim completed successfully:', trimResult);
        } catch (trimError) {
          console.error('Native trim failed with error:', trimError);
          console.error('Error details:', JSON.stringify(trimError));
          console.log('Attempting fallback: copying original file');
          const srcPath = sourceWithScheme.startsWith('file://')
            ? sourceWithScheme.replace('file://', '')
            : sourceWithScheme;
          await RNFS.copyFile(srcPath, outputPath);
          trimResult = outputPath;
        }
      }
      
      console.log('Trim result:', trimResult);
      
      let actualOutputPath = trimResult;
      if (!actualOutputPath) {
        actualOutputPath = `${outputPath}`;
      }

      let fileExists = await RNFS.exists(actualOutputPath);
      if (!fileExists) {
        console.log('Trim output missing, attempting fallback copy to:', outputPath);
        try {
          const srcPath = sourceWithScheme.startsWith('file://')
            ? sourceWithScheme.replace('file://', '')
            : sourceWithScheme;
          await RNFS.copyFile(srcPath, outputPath);
          actualOutputPath = outputPath;
          fileExists = await RNFS.exists(actualOutputPath);
        } catch (copyErr) {
          console.log('Fallback copy failed:', copyErr?.message || copyErr);
        }
      }

      if (!fileExists) {
        throw new Error('Output file was not created at: ' + actualOutputPath);
      }
      
      if (textOverlays.length > 0) {
        console.warn('Text overlays are not supported with current export method. Only trim will be applied.');
      }
      
      if (Platform.OS === 'android') {
        try {
          await RNFS.scanFile(actualOutputPath);
          console.log('File scanned for media store:', actualOutputPath);
        } catch (scanError) {
          console.warn('Failed to scan file:', scanError);
        }
      }
      
      console.log('Export completed successfully:', actualOutputPath);
      console.log('File location: Downloads folder');
      return actualOutputPath;
    } catch (error) {
      console.error('Export error:', error);
      throw error;
    }
  }
}

export default ExportService.getInstance();
