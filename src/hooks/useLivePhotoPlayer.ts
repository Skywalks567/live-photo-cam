import { useVideoPlayer } from 'expo-video';
import { useRef, useState } from 'react';
import { Animated } from 'react-native';

export function useLivePhotoPlayer(videoUri: string | null) {
  const [isPlayingLive, setIsPlayingLive] = useState(false);
  const videoOpacity = useRef(new Animated.Value(0)).current;

  const player = useVideoPlayer(videoUri, (videoPlayer) => {
    videoPlayer.loop = true;
  });

  const startLivePlayback = () => {
    if (!videoUri) return;
    setIsPlayingLive(true);
    player.currentTime = 0;
    player.play();
    Animated.timing(videoOpacity, {
      toValue: 1,
      duration: 160,
      useNativeDriver: true,
    }).start();
  };

  const stopLivePlayback = () => {
    setIsPlayingLive(false);
    Animated.timing(videoOpacity, {
      toValue: 0,
      duration: 120,
      useNativeDriver: true,
    }).start(() => {
      player.pause();
      player.currentTime = 0;
    });
  };

  return {
    player,
    isPlayingLive,
    videoOpacity,
    startLivePlayback,
    stopLivePlayback,
  };
}

