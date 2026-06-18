'use client';

import React, { useRef, useState, useEffect } from 'react';
import { updateVideoPlaybackTelemetry } from '@/actions/progress';
import { useToast } from '@/hooks/use-toast';
import { Play, Pause } from 'lucide-react';

interface VideoPlayerProps {
  videoId: string;
  videoUrl: string;
  initialProgressSeconds?: number;
}

export function VideoPlayer({ videoId, videoUrl, initialProgressSeconds = 0 }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!videoUrl) return;

    async function fetchVideoSource() {
      setLoading(true);
      try {
        const response = await fetch(videoUrl, { method: 'GET' });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Unable to load video.');
        }

        const downloadUrl = data?.data?.downloadUrl ?? data?.downloadUrl;
        if (!downloadUrl) {
          throw new Error('No download URL returned from server.');
        }

        setSourceUrl(downloadUrl);
      } catch (loadError: any) {
        console.error('Video source load error:', loadError);
        setError(loadError?.message ?? 'Failed to load video playback source.');
      } finally {
        setLoading(false);
      }
    }

    fetchVideoSource();
  }, [videoUrl]);

  useEffect(() => {
    if (videoRef.current && initialProgressSeconds > 0) {
      videoRef.current.currentTime = initialProgressSeconds;
    }
  }, [initialProgressSeconds]);

  const togglePlayback = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          toast({ title: 'Playback Interrupted', description: 'Video stream codec failed to initialize.', variant: 'destructive' });
          setIsPlaying(false);
        });
    }
  };

  const handleTimeUpdate = async () => {
    if (!videoRef.current) return;
    const current = Math.floor(videoRef.current.currentTime);
    setCurrentTime(videoRef.current.currentTime);

    // Sync state metadata parameter to database every 10 seconds interval sequence
    if (current > 0 && current % 10 === 0 && duration > 0) {
      await updateVideoPlaybackTelemetry(videoId, current, duration);
    }
  };

  const handleEnded = async () => {
    setIsPlaying(false);
    if (videoRef.current && duration > 0) {
      await updateVideoPlaybackTelemetry(videoId, Math.floor(videoRef.current.duration), duration);
      toast({ title: 'Session Completed', description: 'Telemetry logged. Progress constraints updated.' });
    }
  };

  return (
    <div className="relative bg-black rounded-xl overflow-hidden border shadow-lg w-full max-w-3xl mx-auto group">
      {loading ? (
        <div className="flex h-72 items-center justify-center text-sm text-slate-200">Loading video...</div>
      ) : error ? (
        <div className="flex h-72 items-center justify-center text-sm text-rose-100 bg-rose-500/10">{error}</div>
      ) : (
        <video
          ref={videoRef}
          src={sourceUrl ?? undefined}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={() => videoRef.current && setDuration(videoRef.current.duration)}
          onEnded={handleEnded}
          className="w-full h-auto aspect-video cursor-pointer"
          onClick={togglePlayback}
          playsInline
          disablePictureInPicture
          controlsList="nodownload noremoteplayback"
          onContextMenu={(event) => event.preventDefault()}
          preload="metadata"
          controls
        />
      )}
      
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 combined-via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition duration-200 flex flex-col gap-2">
        <div className="w-full bg-white/20 h-1 rounded-full overflow-hidden">
          <div
            className="bg-indigo-500 h-full transition-all duration-100"
            style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
          />
        </div>
        
        <div className="flex justify-between items-center text-white text-xs">
          <button type="button" onClick={togglePlayback} className="hover:text-indigo-400 transition">
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <span className="font-mono">
            {Math.floor(currentTime / 60)}:{(Math.floor(currentTime % 60)).toString().padStart(2, '0')} / 
            {Math.floor(duration / 60)}:{(Math.floor(duration % 60)).toString().padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );
}