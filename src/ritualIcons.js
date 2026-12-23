// One list of icons for rituals (habits). The phone editor and the rituals list both use it.
// A habit saved with an unknown icon id shows the leaf.
import {
  Apple,
  BookOpen,
  Brain,
  Coffee,
  Dumbbell,
  Footprints,
  GlassWater,
  Heart,
  Leaf,
  Moon,
  Music,
  PenLine,
  Sun,
} from "lucide-react";

export const RITUAL_ICONS = [
  { id: "leaf", label: "Gentle", Icon: Leaf },
  { id: "book", label: "Read", Icon: BookOpen },
  { id: "coffee", label: "Slow", Icon: Coffee },
  { id: "sun", label: "Morning", Icon: Sun },
  { id: "moon", label: "Sleep", Icon: Moon },
  { id: "water", label: "Water", Icon: GlassWater },
  { id: "walk", label: "Walk", Icon: Footprints },
  { id: "move", label: "Move", Icon: Dumbbell },
  { id: "journal", label: "Write", Icon: PenLine },
  { id: "heart", label: "Kindness", Icon: Heart },
  { id: "music", label: "Music", Icon: Music },
  { id: "fruit", label: "Fruit", Icon: Apple },
  { id: "breathe", label: "Breathe", Icon: Brain },
];

export const ritualIcon = (id) =>
  RITUAL_ICONS.find((x) => x.id === id)?.Icon ?? Leaf;
