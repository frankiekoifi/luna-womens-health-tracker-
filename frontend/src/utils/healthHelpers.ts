export type CyclePhase = "menstrual" | "follicular" | "ovulation" | "luteal";

export const getPhaseInfo = (phase: CyclePhase) => {
  const phases = {
    menstrual: {
      emoji: "🌑",
      label: "Menstrual Phase",
      color: "#F06292",
      description:
        "Your body is shedding the uterine lining. Time to rest and restore.",
      tips: [
        "Gentle exercise",
        "Warm baths",
        "Iron-rich foods",
        "Rest & reflect",
      ],
    },
    follicular: {
      emoji: "🌒",
      label: "Follicular Phase",
      color: "#66BB6A",
      description: "Energy is rising! Your body is preparing for ovulation.",
      tips: [
        "Try new workouts",
        "Social activities",
        "Creative projects",
        "High energy foods",
      ],
    },
    ovulation: {
      emoji: "🌕",
      label: "Ovulation",
      color: "#42A5F5",
      description:
        "Peak fertility and energy! Your body is at its most fertile.",
      tips: [
        "High intensity exercise",
        "Socializing",
        "Confidence building",
        "Healthy fats",
      ],
    },
    luteal: {
      emoji: "🌖",
      label: "Luteal Phase",
      color: "#CDB4DB",
      description: "Energy may dip as your body prepares for the next cycle.",
      tips: [
        "Moderate exercise",
        "Comfort foods",
        "Stress reduction",
        "Quality sleep",
      ],
    },
  };
  return phases[phase] || phases.menstrual;
};

export const getMoodInfo = (mood: string) => {
  const moods: Record<
    string,
    {
      color: any;
      emoji: string;
      label: string;
    }
  > = {
    happy: {
      emoji: "😊",
      label: "Happy",
      color: undefined,
    },
    excited: {
      emoji: "🤩",
      label: "Excited",
      color: undefined,
    },
    romantic: {
      emoji: "🥰",
      label: "Romantic",
      color: undefined,
    },
    neutral: {
      emoji: "😐",
      label: "Neutral",
      color: undefined,
    },
    sad: {
      emoji: "😢",
      label: "Sad",
      color: undefined,
    },
    crying: {
      emoji: "😭",
      label: "Crying",
      color: undefined,
    },
    angry: {
      emoji: "😡",
      label: "Angry",
      color: undefined,
    },
    anxious: {
      emoji: "😰",
      label: "Anxious",
      color: undefined,
    },
    stressed: {
      emoji: "😩",
      label: "Stressed",
      color: undefined,
    },
    lonely: {
      emoji: "😔",
      label: "Lonely",
      color: undefined,
    },
    energetic: {
      emoji: "⚡",
      label: "Energetic",
      color: undefined,
    },
    lazy: {
      emoji: "🛋️",
      label: "Lazy",
      color: undefined,
    },
    tired: {
      emoji: "😴",
      label: "Tired",
      color: undefined,
    },
  };
  return moods[mood] || { emoji: "😐", label: mood };
};

export const getSymptomInfo = (symptom: string) => {
  const symptoms: Record<
    string,
    { emoji: string; label: string; color: string }
  > = {
    cramps: { emoji: "💢", label: "Cramps", color: "#F06292" },
    back_pain: { emoji: "🔙", label: "Back Pain", color: "#FF8A65" },
    headache: { emoji: "🤕", label: "Headache", color: "#FFB74D" },
    migraine: { emoji: "😫", label: "Migraine", color: "#FF8A65" },
    bloating: { emoji: "🎈", label: "Bloating", color: "#A5D6A7" },
    acne: { emoji: "😖", label: "Acne", color: "#EF9A9A" },
    breast_tenderness: {
      emoji: "😣",
      label: "Breast Tenderness",
      color: "#F48FB1",
    },
    fatigue: { emoji: "😩", label: "Fatigue", color: "#CE93D8" },
    nausea: { emoji: "🤢", label: "Nausea", color: "#80CBC4" },
    vomiting: { emoji: "🤮", label: "Vomiting", color: "#80CBC4" },
    diarrhea: { emoji: "💩", label: "Diarrhea", color: "#A1887F" },
    constipation: { emoji: "🧻", label: "Constipation", color: "#A1887F" },
    mood_swings: { emoji: "🎢", label: "Mood Swings", color: "#CE93D8" },
    anxiety: { emoji: "😰", label: "Anxiety", color: "#90CAF9" },
    stress: { emoji: "😫", label: "Stress", color: "#FFAB91" },
    depression: { emoji: "😔", label: "Depression", color: "#90A4AE" },
    cravings: { emoji: "🍫", label: "Cravings", color: "#FFCC80" },
    insomnia: { emoji: "🌙", label: "Insomnia", color: "#81D4FA" },
    dizziness: { emoji: "😵", label: "Dizziness", color: "#80CBC4" },
    hot_flashes: { emoji: "🔥", label: "Hot Flashes", color: "#FF8A65" },
    fever: { emoji: "🌡️", label: "Fever", color: "#EF5350" },
    spotting: { emoji: "🩸", label: "Spotting", color: "#F06292" },
  };
  return symptoms[symptom] || { emoji: "📍", label: symptom, color: "#BDBDBD" };
};
