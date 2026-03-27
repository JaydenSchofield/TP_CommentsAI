import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Audio } from 'expo-av';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function VoiceRecorder() {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcription, setTranscription] = useState<string | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);

  useEffect(() => {
    // Request permission for audio recording
    const getPermission = async () => {
      try {
        console.log('Requesting permissions...');
        const permission = await Audio.requestPermissionsAsync();
        console.log('Permission response:', permission);
        
        if (permission.status !== 'granted') {
          setError('Permission to access microphone was denied');
          return;
        }

        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });
        console.log('Audio mode set successfully');
      } catch (err) {
        console.error('Error requesting permissions:', err);
        setError('Failed to get microphone permissions');
      }
    };

    getPermission();

    return () => {
      if (recording) {
        recording.stopAndUnloadAsync();
      }
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, []);

  const uploadAudio = async (uri: string) => {
    try {
      setIsTranscribing(true);
      setError(null);
      
      const formData = new FormData();
      formData.append('audio', {
        uri,
        type: 'audio/wav',
        name: 'recording.wav',
      } as any);

      // Replace with your IP address
      const response = await fetch('http://10.148.108.114:3000/transcribe', {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to transcribe audio');
      }

      const data = await response.json();
      setTranscription(data.transcription);
    } catch (err) {
      console.error('Error uploading audio:', err);
      setError('Failed to transcribe audio');
    } finally {
      setIsTranscribing(false);
    }
  };

  const startRecording = async () => {
    try {
      console.log('Starting recording...');
      setError(null);
      setTranscription(null);
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      setIsRecording(true);
      console.log('Recording started');
    } catch (err) {
      console.error('Failed to start recording:', err);
      setError('Failed to start recording');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    try {
      console.log('Stopping recording...');
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      console.log('Recording URI:', uri);
      setRecording(null);
      setIsRecording(false);

      if (uri) {
        const { sound: newSound } = await Audio.Sound.createAsync({ uri });
        // Add playback status listener
        newSound.setOnPlaybackStatusUpdate((status) => {
          if (status.isLoaded) {
            setIsPlaying(status.isPlaying);
            // Reset isPlaying when playback finishes
            if (status.didJustFinish) {
              setIsPlaying(false);
            }
          }
        });
        setSound(newSound);
        console.log('Sound created successfully');
        
        // Upload audio for transcription
        await uploadAudio(uri);
      }
    } catch (err) {
      console.error('Failed to stop recording:', err);
      setError('Failed to stop recording');
    }
  };

  const playSound = async () => {
    if (!sound) return;

    try {
      if (isPlaying) {
        await sound.pauseAsync();
      } else {
        await sound.replayAsync();
      }
    } catch (err) {
      console.error('Failed to play sound:', err);
      setError('Failed to play recording');
    }
  };

  return (
    <View style={styles.container}>
      {error && <Text style={styles.error}>{error}</Text>}
      
      <View style={styles.iconContainer}>
        <TouchableOpacity
          onPress={isRecording ? stopRecording : startRecording}
          style={[styles.iconButton, isRecording && styles.recording]}
        >
          <MaterialCommunityIcons
            name={isRecording ? "stop-circle-outline" : "record-circle-outline"}
            size={64}
            color={isRecording ? "#ff4444" : "#666"}
            style={styles.icon}
          />
        </TouchableOpacity>

        {sound && (
          <TouchableOpacity 
            onPress={playSound} 
            style={[styles.iconButton, isPlaying && styles.playing]}
          >
            <MaterialCommunityIcons
              name={isPlaying ? "pause-circle-outline" : "play-circle-outline"}
              size={64}
              color={isPlaying ? "#4CAF50" : "#666"}
              style={styles.icon}
            />
          </TouchableOpacity>
        )}
      </View>

      {isTranscribing && (
        <View style={styles.transcribingContainer}>
          <ActivityIndicator size="small" color="#666" />
          <Text style={styles.transcribingText}>Transcribing...</Text>
        </View>
      )}

      {transcription && (
        <View style={styles.transcriptionContainer}>
          <Text style={styles.transcriptionTitle}>Transcription:</Text>
          <Text style={styles.transcriptionText}>{transcription}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  iconContainer: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'center',
  },
  iconButton: {
    padding: 10,
    borderRadius: 40,
    backgroundColor: '#f5f5f5',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  recording: {
    backgroundColor: '#ffe5e5',
  },
  playing: {
    backgroundColor: '#e8f5e9',
  },
  icon: {
    transform: [{ rotate: '0deg' }],
  },
  error: {
    color: 'red',
    marginBottom: 10,
  },
  transcribingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
  },
  transcribingText: {
    color: '#666',
    fontSize: 16,
  },
  transcriptionContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  transcriptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  transcriptionText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#666',
  },
}); 