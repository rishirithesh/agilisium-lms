'use client';
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.VideoPlayer = VideoPlayer;
const react_1 = __importStar(require("react"));
const progress_1 = require("@/actions/progress");
const use_toast_1 = require("@/hooks/use-toast");
const lucide_react_1 = require("lucide-react");
function VideoPlayer({ videoId, videoUrl, initialProgressSeconds = 0 }) {
    const videoRef = (0, react_1.useRef)(null);
    const [isPlaying, setIsPlaying] = (0, react_1.useState)(false);
    const [currentTime, setCurrentTime] = (0, react_1.useState)(0);
    const [duration, setDuration] = (0, react_1.useState)(0);
    const [sourceUrl, setSourceUrl] = (0, react_1.useState)(null);
    const [loading, setLoading] = (0, react_1.useState)(true);
    const [error, setError] = (0, react_1.useState)(null);
    const { toast } = (0, use_toast_1.useToast)();
    (0, react_1.useEffect)(() => {
        if (!videoUrl)
            return;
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
            }
            catch (loadError) {
                console.error('Video source load error:', loadError);
                setError(loadError?.message ?? 'Failed to load video playback source.');
            }
            finally {
                setLoading(false);
            }
        }
        fetchVideoSource();
    }, [videoUrl]);
    (0, react_1.useEffect)(() => {
        if (videoRef.current && initialProgressSeconds > 0) {
            videoRef.current.currentTime = initialProgressSeconds;
        }
    }, [initialProgressSeconds]);
    const togglePlayback = () => {
        if (!videoRef.current)
            return;
        if (isPlaying) {
            videoRef.current.pause();
            setIsPlaying(false);
        }
        else {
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
        if (!videoRef.current)
            return;
        const current = Math.floor(videoRef.current.currentTime);
        setCurrentTime(videoRef.current.currentTime);
        // Sync state metadata parameter to database every 10 seconds interval sequence
        if (current > 0 && current % 10 === 0 && duration > 0) {
            await (0, progress_1.updateVideoPlaybackTelemetry)(videoId, current, duration);
        }
    };
    const handleEnded = async () => {
        setIsPlaying(false);
        if (videoRef.current && duration > 0) {
            await (0, progress_1.updateVideoPlaybackTelemetry)(videoId, Math.floor(videoRef.current.duration), duration);
            toast({ title: 'Session Completed', description: 'Telemetry logged. Progress constraints updated.' });
        }
    };
    return (<div className="relative bg-black rounded-xl overflow-hidden border shadow-lg w-full max-w-3xl mx-auto group">
      {loading ? (<div className="flex h-72 items-center justify-center text-sm text-slate-200">Loading video...</div>) : error ? (<div className="flex h-72 items-center justify-center text-sm text-rose-100 bg-rose-500/10">{error}</div>) : (<video ref={videoRef} src={sourceUrl ?? undefined} onTimeUpdate={handleTimeUpdate} onLoadedMetadata={() => videoRef.current && setDuration(videoRef.current.duration)} onEnded={handleEnded} className="w-full h-auto aspect-video cursor-pointer" onClick={togglePlayback} playsInline disablePictureInPicture controlsList="nodownload noremoteplayback" onContextMenu={(event) => event.preventDefault()} preload="metadata" controls/>)}
      
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 combined-via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition duration-200 flex flex-col gap-2">
        <div className="w-full bg-white/20 h-1 rounded-full overflow-hidden">
          <div className="bg-indigo-500 h-full transition-all duration-100" style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}/>
        </div>
        
        <div className="flex justify-between items-center text-white text-xs">
          <button type="button" onClick={togglePlayback} className="hover:text-indigo-400 transition">
            {isPlaying ? <lucide_react_1.Pause className="h-4 w-4"/> : <lucide_react_1.Play className="h-4 w-4"/>}
          </button>
          <span className="font-mono">
            {Math.floor(currentTime / 60)}:{(Math.floor(currentTime % 60)).toString().padStart(2, '0')} / 
            {Math.floor(duration / 60)}:{(Math.floor(duration % 60)).toString().padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>);
}
