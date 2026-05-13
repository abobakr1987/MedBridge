export type Severity = "mild" | "moderate" | "severe" | "critical";

export type BodyArea =
  | "head"
  | "face"
  | "neck"
  | "chest"
  | "back"
  | "abdomen"
  | "upper_arm"
  | "forearm"
  | "hand"
  | "upper_leg"
  | "lower_leg"
  | "foot"
  | "other";

export type SymptomDuration =
  | "less_than_1_day"
  | "1_to_3_days"
  | "1_week"
  | "2_plus_weeks"
  | "1_plus_month";

export type Sex = "male" | "female" | "other";

export interface PatientInfo {
  age: number;
  sex: Sex;
  symptomDuration: SymptomDuration;
  bodyArea: BodyArea;
  notes: string;
}

export interface DiagnosisResult {
  conditionName: string;
  confidence: "high" | "medium" | "low";
  severity: Severity;
  description: string;
  recommendedActions: string[];
  referralRequired: boolean;
  referralReason?: string;
}

export interface CaseRecord {
  id: string;
  createdAt: string;
  photoUri: string;
  voiceNoteUri?: string;
  patientInfo: PatientInfo;
  diagnosis: DiagnosisResult;
  followUpStatus: "none" | "pending" | "completed";
  followUpNotes?: string;
}

export interface AppSettings {
  language: string;
  languageLabel: string;
  modelDownloaded: boolean;
  modelVersion: string;
}

export const SEVERITY_CONFIG: Record<Severity, { label: string; color: string; bgColor: string }> = {
  mild: { label: "Mild", color: "#00A86B", bgColor: "#E6F7F0" },
  moderate: { label: "Moderate", color: "#E6A800", bgColor: "#FFF8E1" },
  severe: { label: "Severe", color: "#CC3333", bgColor: "#FFEBEE" },
  critical: { label: "Critical — Refer", color: "#7C3AED", bgColor: "#F3E8FF" },
};

export const BODY_AREAS: { value: BodyArea; label: string }[] = [
  { value: "head", label: "Head" },
  { value: "face", label: "Face" },
  { value: "neck", label: "Neck" },
  { value: "chest", label: "Chest" },
  { value: "back", label: "Back" },
  { value: "abdomen", label: "Abdomen" },
  { value: "upper_arm", label: "Upper Arm" },
  { value: "forearm", label: "Forearm" },
  { value: "hand", label: "Hand" },
  { value: "upper_leg", label: "Upper Leg" },
  { value: "lower_leg", label: "Lower Leg" },
  { value: "foot", label: "Foot" },
  { value: "other", label: "Other" },
];

export const SYMPTOM_DURATIONS: { value: SymptomDuration; label: string }[] = [
  { value: "less_than_1_day", label: "Less than 1 day" },
  { value: "1_to_3_days", label: "1–3 days" },
  { value: "1_week", label: "About 1 week" },
  { value: "2_plus_weeks", label: "2+ weeks" },
  { value: "1_plus_month", label: "1+ month" },
];

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "pt", label: "Português" },
  { code: "ar", label: "العربية" },
  { code: "hi", label: "हिन्दी" },
  { code: "bn", label: "বাংলা" },
  { code: "sw", label: "Kiswahili" },
  { code: "ha", label: "Hausa" },
  { code: "am", label: "አማርኛ" },
  { code: "yo", label: "Yorùbá" },
  { code: "ig", label: "Igbo" },
  { code: "zu", label: "isiZulu" },
  { code: "rw", label: "Kinyarwanda" },
  { code: "so", label: "Soomaali" },
  { code: "zh", label: "中文" },
  { code: "ja", label: "日本語" },
  { code: "ko", label: "한국어" },
  { code: "ru", label: "Русский" },
  { code: "de", label: "Deutsch" },
  { code: "it", label: "Italiano" },
  { code: "tr", label: "Türkçe" },
  { code: "vi", label: "Tiếng Việt" },
  { code: "th", label: "ไทย" },
  { code: "id", label: "Bahasa Indonesia" },
  { code: "ms", label: "Bahasa Melayu" },
  { code: "tl", label: "Filipino" },
  { code: "ur", label: "اردو" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "mr", label: "मराठी" },
  { code: "gu", label: "ગુજરાતી" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "ml", label: "മലയാളം" },
  { code: "my", label: "မြန်မာ" },
  { code: "ne", label: "नेपाली" },
  { code: "si", label: "සිංහල" },
  { code: "km", label: "ភាសាខ្មែរ" },
  { code: "lo", label: "ລາວ" },
  { code: "ps", label: "پښتو" },
];
