import { useEffect, useState } from "react";
import { Play, Search, Video } from "lucide-react";
import { YouTubeVideo } from "../types/recipe";

interface RecipeVideoSectionProps {
  recipeName: string;
  cuisine: string;
}

export function RecipeVideoSection({ recipeName, cuisine }: RecipeVideoSectionProps) {
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [configured, setConfigured] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    const fetchVideos = async () => {
      setLoading(true);
      try {
        const query = `${recipeName} ${cuisine} recipe cooking tutorial`;
        const res = await fetch(`/api/recipe-videos?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (isMounted) {
          setConfigured(data?.configured !== false);
          const list = Array.isArray(data?.videos) ? data.videos : [];
          setVideos(list);
          if (list.length > 0) {
            setSelectedVideoId(list[0].id);
          }
        }
      } catch {
        if (isMounted) {
          setVideos([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    fetchVideos();
    return () => {
      isMounted = false;
    };
  }, [recipeName, cuisine]);

  const searchQuery = encodeURIComponent(`${recipeName} ${cuisine} recipe`);
  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${searchQuery}`;

  const selectedVideo = videos.find((v) => v.id === selectedVideoId) || videos[0];

  if (!configured || videos.length === 0) {
    return (
      <div className="print-break-avoid rounded-3xl border border-[#E7DEC8] dark:border-[#382E27] bg-[#FCF9F4] dark:bg-[#171310] p-6 sm:p-8 mb-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EADBC2] dark:border-[#3F342C] bg-white dark:bg-[#241E1A] text-[#B45309] dark:text-[#F59E0B]">
          <Video className="h-6 w-6" />
        </div>
        <h3 className="font-serif text-xl font-semibold text-[#1F1A15] dark:text-[#F5EFE6]">
          Watch it cooked
        </h3>
        <p className="mt-2 text-sm text-[#6B5E52] dark:text-[#B8ACA0] max-w-md mx-auto">
          Explore video demonstrations and visual techniques for crafting {recipeName} on YouTube.
        </p>
        <div className="mt-5">
          <a
            href={youtubeSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white px-5 py-2.5 text-xs font-semibold shadow transition-colors"
          >
            <Search className="h-4 w-4" />
            <span>Search this recipe on YouTube</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="print-break-avoid rounded-3xl border border-[#E7DEC8] dark:border-[#382E27] bg-[#FCF9F4] dark:bg-[#171310] p-6 sm:p-8 mb-8">
      <div className="flex items-center justify-between gap-3 mb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A4A06] dark:text-[#F59E0B]">
            Video Masterclass
          </span>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1F1A15] dark:text-[#F5EFE6] mt-1">
            Watch it cooked
          </h3>
        </div>
        <span className="text-xs font-medium text-[#7C6D5F] dark:text-[#A39689]">
          {videos.length} tutorials found
        </span>
      </div>

      {/* Large 16:9 Player */}
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#E5D9C5] dark:border-[#382E27] bg-black shadow-md">
        {isPlaying && selectedVideo ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${selectedVideo.id}?autoplay=1`}
            title={selectedVideo.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <div
            role="button"
            tabIndex={0}
            onClick={() => setIsPlaying(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setIsPlaying(true);
            }}
            className="group relative h-full w-full cursor-pointer flex items-center justify-center bg-black"
          >
            {selectedVideo?.thumbnail && (
              <img
                src={selectedVideo.thumbnail}
                alt={selectedVideo.title}
                className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/10" />
            <div className="absolute flex h-16 w-16 items-center justify-center rounded-full bg-[#B45309] text-white shadow-xl transition-transform group-hover:scale-110">
              <Play className="h-7 w-7 translate-x-0.5 fill-current" />
            </div>
            <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md rounded-xl p-3 text-white">
              <p className="font-serif text-sm font-semibold truncate">{selectedVideo?.title}</p>
              <p className="text-xs opacity-80">{selectedVideo?.channel}</p>
            </div>
          </div>
        )}
      </div>

      {/* 3 Smaller Thumbnails to switch */}
      {videos.length > 1 && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          {videos.map((vid) => {
            const isSelected = vid.id === selectedVideoId;
            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => {
                  setSelectedVideoId(vid.id);
                  setIsPlaying(true);
                }}
                className={`group relative text-left overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                  isSelected ? "border-[#B45309] ring-2 ring-[#B45309]/30" : "border-[#E5D9C5] dark:border-[#382E27] opacity-80 hover:opacity-100"
                }`}
              >
                <div className="aspect-video w-full bg-black">
                  <img src={vid.thumbnail} alt={vid.title} className="h-full w-full object-cover" />
                </div>
                <div className="p-2 bg-white dark:bg-[#1E1916]">
                  <p className="text-[11px] font-medium text-[#1F1A15] dark:text-[#F5EFE6] truncate">
                    {vid.title}
                  </p>
                  <p className="text-[10px] text-[#7C6D5F] dark:text-[#A39689] truncate">
                    {vid.channel}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
