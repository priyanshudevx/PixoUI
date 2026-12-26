// media icons: original geometry on the 24px grid (see ../types.ts).
import { createIcon } from "../create-icon";
import type { IconDefinition } from "../types";
import { c, p, r } from "./shared";

export const mediaDefinitions = {
  play: {
    category: "media",
    animation: "scale",
    keywords: ["start", "video", "run"],
    elements: [p("M8 5.5v13l11-6.5z")],
  },
  pause: {
    category: "media",
    animation: "pulse",
    keywords: ["hold", "stop", "video"],
    elements: [p("M9 5.5v13"), p("M15 5.5v13")],
  },
  stop: {
    category: "media",
    keywords: ["halt", "square"],
    elements: [r(6.5, 6.5, 11, 11, 1.5)],
  },
  mic: {
    category: "media",
    animation: "pulse",
    keywords: ["microphone", "record", "voice"],
    elements: [
      r(9.5, 3.5, 5, 10, 2.5),
      p("M6 11a6 6 0 0 0 12 0"),
      p("M12 17v3.5"),
      p("M8.5 20.5h7"),
    ],
  },
  volume: {
    category: "media",
    animation: "pulse",
    keywords: ["speaker", "sound", "audio", "loud"],
    elements: [
      p("M4 10v4h3.5L13 18.5v-13L7.5 10H4z"),
      p("M16.2 9.6a3.4 3.4 0 0 1 0 4.8"),
      p("M18.7 7.2a6.8 6.8 0 0 1 0 9.6"),
    ],
  },
  "volume-x": {
    category: "media",
    animation: "wiggle",
    keywords: ["mute", "silent", "speaker", "off"],
    elements: [
      p("M4 10v4h3.5L13 18.5v-13L7.5 10H4z"),
      p("M16.5 9.8l4.7 4.7"),
      p("M21.2 9.8l-4.7 4.7"),
    ],
  },
  camera: {
    category: "media",
    animation: "pulse",
    keywords: ["photo", "picture", "capture"],
    elements: [
      r(3.5, 7.5, 17, 12, 2),
      p("M9 7.5l1.5-2.7h3L15 7.5"),
      c(12, 13.5, 3.4),
    ],
  },
  video: {
    category: "media",
    animation: "slide-right",
    keywords: ["film", "record", "camera"],
    elements: [r(3.5, 6.5, 12.5, 11, 2), p("M16 10.6l4.5-2.8v8.4L16 13.4")],
  },
  music: {
    category: "media",
    animation: "wiggle",
    keywords: ["song", "note", "audio"],
    elements: [
      p("M9.5 18.3V6.2l10-2.2v11.3"),
      c(6.8, 18.3, 2.7),
      c(16.8, 15.3, 2.7),
    ],
  },
  headphones: {
    category: "media",
    animation: "bob-up",
    keywords: ["audio", "listen", "earphones"],
    elements: [
      p("M4.8 15.5v-2.8a7.2 7.2 0 0 1 14.4 0v2.8"),
      r(3.5, 14, 3.6, 6.2, 1.8),
      r(16.9, 14, 3.6, 6.2, 1.8),
    ],
  },
  monitor: {
    category: "media",
    keywords: ["screen", "display", "desktop"],
    elements: [r(3.5, 5, 17, 12, 2), p("M12 17v3.2"), p("M8.5 20.5h7")],
  },
  smartphone: {
    category: "media",
    animation: "wiggle",
    keywords: ["phone", "mobile", "device"],
    elements: [r(7.5, 3.5, 9, 17, 2), p("M10.5 17.8h3")],
  },
} as const satisfies Record<string, IconDefinition>;

export const PlayIcon = createIcon("play", mediaDefinitions.play);
export const PauseIcon = createIcon("pause", mediaDefinitions.pause);
export const StopIcon = createIcon("stop", mediaDefinitions.stop);
export const MicIcon = createIcon("mic", mediaDefinitions.mic);
export const VolumeIcon = createIcon("volume", mediaDefinitions.volume);
export const VolumeXIcon = createIcon("volume-x", mediaDefinitions["volume-x"]);
export const CameraIcon = createIcon("camera", mediaDefinitions.camera);
export const VideoIcon = createIcon("video", mediaDefinitions.video);
export const MusicIcon = createIcon("music", mediaDefinitions.music);
export const HeadphonesIcon = createIcon(
  "headphones",
  mediaDefinitions.headphones,
);
export const MonitorIcon = createIcon("monitor", mediaDefinitions.monitor);
export const SmartphoneIcon = createIcon(
  "smartphone",
  mediaDefinitions.smartphone,
);
