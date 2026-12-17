import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Scan, X } from "lucide-react";
import { tmdbImageUrl, tmdbOriginalImageUrl, tmdbPosterSrcSet } from "@/lib/tmdbImage";

type PosterState = { src: string; alt: string } | null;
const PosterViewerContext = createContext<(poster: PosterState) => void>(
  () => {},
);

export function PosterViewerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [poster, setPoster] = useState<PosterState>(null);
  const close = useCallback(() => setPoster(null), []);

  useEffect(() => {
    if (!poster) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [poster, close]);

  return (
    <PosterViewerContext.Provider value={setPoster}>
      {children}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {poster && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`${poster.alt} full-size viewer`}
                className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md sm:p-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) close();
                }}
                onTouchStart={(event) => {
                  if (event.target === event.currentTarget) close();
                }}
              >
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close poster viewer"
                  className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-black/50 p-3 text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-7 sm:top-7"
                >
                  <X className="h-5 w-5" />
                </button>
                <motion.img
                  src={poster.src}
                  alt={poster.alt}
                  role="img"
                  aria-modal="true"
                  className="max-h-[calc(100dvh-2rem)] max-w-[calc(100vw-2rem)] rounded-lg object-contain shadow-2xl sm:max-h-[calc(100dvh-4rem)] sm:max-w-[calc(100vw-4rem)]"
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.24, ease: "easeOut" }}
                  onMouseDown={(event) => event.stopPropagation()}
                  onTouchStart={(event) => event.stopPropagation()}
                />
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </PosterViewerContext.Provider>
  );
}

interface InteractivePosterProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  highQualitySrc?: string | null;
}

/** Poster-only image trigger. Viewer clicks still bubble to any existing card or link action. */
export function InteractivePoster({
  src,
  alt = "Movie poster",
  className = "",
  highQualitySrc,
  onClick,
  ...imageProps
}: InteractivePosterProps) {
  const openViewer = useContext(PosterViewerContext);
  const compactWidth =
    /\bw-10\b/.test(className) ? "40px" :
    /\bw-12\b/.test(className) ? "48px" :
    /\bw-14\b/.test(className) ? "56px" :
    /\bw-16\b/.test(className) ? "64px" :
    /\bw-28\b/.test(className) ? "112px" :
    /\bw-32\b/.test(className) ? "128px" :
    /\bw-36\b/.test(className) ? "144px" :
    /\bw-52\b/.test(className) ? "208px" : undefined;
  const open = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (src) {
      openViewer({ src: highQualitySrc || tmdbOriginalImageUrl(src), alt });
    }
    onClick?.(event as unknown as React.MouseEvent<HTMLImageElement>);
  };

  return (
    <button
      type="button"
      aria-label={`View full size: ${alt}`}
      title="View poster"
      onClick={open}
      onKeyDown={(event) => event.stopPropagation()}
      className={`poster-trigger group/poster relative block overflow-hidden border-0 bg-transparent p-0 text-left align-middle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${className}`}
    >
      <img
        {...imageProps}
        src={tmdbImageUrl(src)}
        srcSet={imageProps.srcSet || tmdbPosterSrcSet(src)}
        sizes={imageProps.sizes || compactWidth || "(max-width: 640px) 45vw, (max-width: 1024px) 24vw, 200px"}
        loading={imageProps.loading || "lazy"}
        decoding={imageProps.decoding || "async"}
        alt={alt}
        className={`${className} h-full w-full object-cover transition-transform duration-500 ease-out group-hover/poster:scale-[1.04]`}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover/poster:bg-black/30 group-hover/poster:opacity-100 group-focus-visible/poster:bg-black/30 group-focus-visible/poster:opacity-100"
      >
        <span className="rounded-full border border-white/25 bg-black/40 p-3 text-white shadow-lg backdrop-blur-sm">
          <Scan className="h-5 w-5" />
        </span>
      </span>
    </button>
  );
}
