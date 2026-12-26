// communication icons: original geometry on the 24px grid (see ../types.ts).
import { createIcon } from "../create-icon";
import type { IconDefinition } from "../types";
import { c, dot, e, p, r } from "./shared";

export const communicationDefinitions = {
  mail: {
    category: "communication",
    animation: "wiggle",
    keywords: ["email", "envelope", "message", "inbox"],
    elements: [r(3.5, 6, 17, 12.5, 2), p("M4.2 7.6L12 13.4l7.8-5.8")],
  },
  message: {
    category: "communication",
    animation: "wiggle",
    keywords: ["chat", "comment", "talk", "bubble"],
    elements: [
      p(
        "M5.2 4.5h13.6A1.7 1.7 0 0 1 20.5 6.2v8.6a1.7 1.7 0 0 1-1.7 1.7H9.2L4.8 20.8v-4.3H5.2a1.7 1.7 0 0 1-1.7-1.7V6.2A1.7 1.7 0 0 1 5.2 4.5z",
      ),
      dot(8.5, 10.5, 1.1),
      dot(12, 10.5, 1.1),
      dot(15.5, 10.5, 1.1),
    ],
  },
  bell: {
    category: "communication",
    animation: "swing",
    keywords: ["notification", "alert", "ring"],
    elements: [
      p("M6 16.5v-4.8a6 6 0 0 1 12 0v4.8l1.6 3.2H4.4z"),
      p("M10.2 20.4a2 2 0 0 0 3.6 0"),
    ],
  },
  phone: {
    category: "communication",
    animation: "wiggle",
    keywords: ["call", "handset", "contact"],
    elements: [
      p(
        "M6.6 3.8h2.9l1.5 4.9-2.2 1.8a12.6 12.6 0 0 0 4.9 4.9l1.8-2.2 4.9 1.5v2.9a2 2 0 0 1-2.2 2A17.6 17.6 0 0 1 4.6 6a2 2 0 0 1 2-2.2z",
      ),
    ],
  },
  send: {
    category: "communication",
    animation: "nudge",
    keywords: ["paper", "plane", "message", "submit"],
    elements: [
      p("M20.8 3.8L10.6 13.9"),
      p("M20.8 3.8L14.2 20.8l-3.6-6.9-6.9-3.6z"),
    ],
  },
  "at-sign": {
    category: "communication",
    animation: "pulse",
    keywords: ["mention", "email", "handle"],
    elements: [
      c(12, 12, 3.6),
      p("M15.6 8.8v5.4a2.5 2.5 0 0 0 5 0v-2.2a8.6 8.6 0 1 0-2.9 6.4"),
    ],
  },
  user: {
    category: "communication",
    animation: "pulse",
    keywords: ["person", "profile", "account"],
    elements: [c(12, 8.4, 3.8), p("M5.2 20.4a6.9 6.9 0 0 1 13.6 0")],
  },
  users: {
    category: "communication",
    animation: "pulse",
    keywords: ["people", "team", "group", "members"],
    elements: [
      c(9.4, 8.5, 3.5),
      p("M3.6 20a5.9 5.9 0 0 1 11.6 0"),
      p("M15.9 5.4a3.5 3.5 0 0 1 0 6.2"),
      p("M17.4 14.5a5.9 5.9 0 0 1 3 5.5"),
    ],
  },
  calendar: {
    category: "communication",
    animation: "bob-up",
    keywords: ["date", "schedule", "event", "month"],
    elements: [
      r(4, 5.5, 16, 15, 2),
      p("M4 10.2h16"),
      p("M8.5 3.5v4"),
      p("M15.5 3.5v4"),
    ],
  },
  clock: {
    category: "communication",
    animation: "pulse",
    keywords: ["time", "hour", "watch", "schedule"],
    elements: [c(12, 12, 8.5), p("M12 7.6V12l3.2 2")],
  },
  globe: {
    category: "communication",
    animation: "pulse",
    keywords: ["world", "web", "earth", "language"],
    elements: [c(12, 12, 8.5), e(12, 12, 3.9, 8.5), p("M3.5 12h17")],
  },
  "map-pin": {
    category: "communication",
    animation: "bob-up",
    keywords: ["location", "place", "marker", "address"],
    elements: [
      p(
        "M12 20.8S5.6 15.5 5.6 10.4a6.4 6.4 0 0 1 12.8 0C18.4 15.5 12 20.8 12 20.8z",
      ),
      c(12, 10.4, 2.4),
    ],
  },
} as const satisfies Record<string, IconDefinition>;

export const MailIcon = createIcon("mail", communicationDefinitions.mail);
export const MessageIcon = createIcon(
  "message",
  communicationDefinitions.message,
);
export const BellIcon = createIcon("bell", communicationDefinitions.bell);
export const PhoneIcon = createIcon("phone", communicationDefinitions.phone);
export const SendIcon = createIcon("send", communicationDefinitions.send);
export const AtSignIcon = createIcon(
  "at-sign",
  communicationDefinitions["at-sign"],
);
export const UserIcon = createIcon("user", communicationDefinitions.user);
export const UsersIcon = createIcon("users", communicationDefinitions.users);
export const CalendarIcon = createIcon(
  "calendar",
  communicationDefinitions.calendar,
);
export const ClockIcon = createIcon("clock", communicationDefinitions.clock);
export const GlobeIcon = createIcon("globe", communicationDefinitions.globe);
export const MapPinIcon = createIcon(
  "map-pin",
  communicationDefinitions["map-pin"],
);
