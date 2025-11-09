package com.videoeditorapp;

import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.net.Uri;
import android.util.Log;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

import java.io.File;
import java.io.IOException;
import java.nio.ByteBuffer;

public class VideoTrimModule extends ReactContextBaseJavaModule {
    private static final String TAG = "VideoTrimModule";
    private final ReactApplicationContext reactContext;

    public VideoTrimModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
    }

    @Override
    public String getName() {
        return "VideoTrimModule";
    }

    @ReactMethod
    public void trimVideo(String sourcePath, int startMs, int endMs, String outputPath, Promise promise) {
        try {
            Log.d(TAG, "VideoTrimModule.trimVideo called");
            Log.d(TAG, "Source: " + sourcePath);
            Log.d(TAG, "Start: " + startMs + "ms, End: " + endMs + "ms");
            Log.d(TAG, "Output: " + outputPath);
            
            String cleanSourcePath = sourcePath.replace("file://", "");
            String cleanOutputPath = outputPath.replace("file://", "");
            
            Log.d(TAG, "Clean source: " + cleanSourcePath);
            Log.d(TAG, "Clean output: " + cleanOutputPath);
            
            File sourceFile = new File(cleanSourcePath);
            if (!sourceFile.exists()) {
                Log.e(TAG, "Source file does not exist!");
                promise.reject("FILE_NOT_FOUND", "Source file does not exist: " + cleanSourcePath);
                return;
            }
            
            Log.d(TAG, "Source file exists, size: " + sourceFile.length() + " bytes");

            Log.d(TAG, "Starting trimVideoInternal...");
            boolean success = trimVideoInternal(cleanSourcePath, startMs, endMs, cleanOutputPath);
            
            if (success) {
                File outputFile = new File(cleanOutputPath);
                Log.d(TAG, "Trim successful! Output size: " + outputFile.length() + " bytes");
                promise.resolve(cleanOutputPath);
            } else {
                Log.e(TAG, "Trim failed!");
                promise.reject("TRIM_FAILED", "Failed to trim video");
            }
        } catch (Exception e) {
            Log.e(TAG, "Error trimming video", e);
            promise.reject("TRIM_ERROR", e.getMessage() + "\n" + Log.getStackTraceString(e));
        }
    }

    private boolean trimVideoInternal(String sourcePath, int startMs, int endMs, String outputPath) {
        MediaExtractor extractor = new MediaExtractor();
        MediaMuxer muxer = null;
        
        try {
            Log.d(TAG, "Setting data source: " + sourcePath);
            extractor.setDataSource(sourcePath);
            int trackCount = extractor.getTrackCount();
            Log.d(TAG, "Track count: " + trackCount);
            
            muxer = new MediaMuxer(outputPath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
            
            int videoTrackIndex = -1;
            int audioTrackIndex = -1;
            int muxerVideoTrack = -1;
            int muxerAudioTrack = -1;
            
            for (int i = 0; i < trackCount; i++) {
                MediaFormat format = extractor.getTrackFormat(i);
                String mime = format.getString(MediaFormat.KEY_MIME);
                Log.d(TAG, "Track " + i + " mime: " + mime);
                
                if (mime.startsWith("video/")) {
                    videoTrackIndex = i;
                    muxerVideoTrack = muxer.addTrack(format);
                    Log.d(TAG, "Video track found at index " + i + ", muxer track: " + muxerVideoTrack);
                } else if (mime.startsWith("audio/")) {
                    audioTrackIndex = i;
                    muxerAudioTrack = muxer.addTrack(format);
                    Log.d(TAG, "Audio track found at index " + i + ", muxer track: " + muxerAudioTrack);
                }
            }
            
            Log.d(TAG, "Starting muxer...");
            muxer.start();
            
            long startUs = startMs * 1000L;
            long endUs = endMs * 1000L;
            Log.d(TAG, "Trim range: " + startUs + " to " + endUs + " microseconds");
            
            if (videoTrackIndex >= 0) {
                Log.d(TAG, "Processing video track...");
                copyTrack(extractor, muxer, videoTrackIndex, muxerVideoTrack, startUs, endUs);
                Log.d(TAG, "Video track processed");
            }
            
            if (audioTrackIndex >= 0) {
                Log.d(TAG, "Processing audio track...");
                copyTrack(extractor, muxer, audioTrackIndex, muxerAudioTrack, startUs, endUs);
                Log.d(TAG, "Audio track processed");
            }
            
            Log.d(TAG, "Trim completed successfully");
            return true;
            
        } catch (Exception e) {
            Log.e(TAG, "Error in trimVideoInternal", e);
            return false;
        } finally {
            try {
                if (muxer != null) {
                    Log.d(TAG, "Stopping muxer...");
                    muxer.stop();
                    muxer.release();
                }
                extractor.release();
                Log.d(TAG, "Resources released");
            } catch (Exception e) {
                Log.e(TAG, "Error releasing resources", e);
            }
        }
    }
    
    private void copyTrack(MediaExtractor extractor, MediaMuxer muxer, int sourceTrack, 
                          int muxerTrack, long startTimeUs, long endTimeUs) {
        extractor.selectTrack(sourceTrack);
        extractor.seekTo(startTimeUs, MediaExtractor.SEEK_TO_PREVIOUS_SYNC);
        
        ByteBuffer buffer = ByteBuffer.allocate(1024 * 1024);
        MediaCodec.BufferInfo bufferInfo = new MediaCodec.BufferInfo();
        
        while (true) {
            int sampleSize = extractor.readSampleData(buffer, 0);
            if (sampleSize < 0) {
                break;
            }
            
            long presentationTimeUs = extractor.getSampleTime();
            
            if (presentationTimeUs > endTimeUs) {
                break;
            }
            
            if (presentationTimeUs >= startTimeUs) {
                bufferInfo.offset = 0;
                bufferInfo.size = sampleSize;
                bufferInfo.presentationTimeUs = presentationTimeUs - startTimeUs;
                bufferInfo.flags = extractor.getSampleFlags();
                
                muxer.writeSampleData(muxerTrack, buffer, bufferInfo);
            }
            
            extractor.advance();
        }
        
        extractor.unselectTrack(sourceTrack);
    }
}
