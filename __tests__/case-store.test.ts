import { describe, it, expect } from "vitest";
import { SEVERITY_CONFIG, BODY_AREAS, SUPPORTED_LANGUAGES, SYMPTOM_DURATIONS } from "../lib/types";
import type { CaseRecord, PatientInfo, DiagnosisResult, Severity } from "../lib/types";

describe("Types and Constants", () => {
  it("should have all severity levels defined", () => {
    const severities: Severity[] = ["mild", "moderate", "severe", "critical"];
    severities.forEach((s) => {
      expect(SEVERITY_CONFIG[s]).toBeDefined();
      expect(SEVERITY_CONFIG[s].label).toBeTruthy();
      expect(SEVERITY_CONFIG[s].color).toBeTruthy();
      expect(SEVERITY_CONFIG[s].bgColor).toBeTruthy();
    });
  });

  it("should have body areas defined with correct structure", () => {
    expect(BODY_AREAS.length).toBe(13);
    BODY_AREAS.forEach((area) => {
      expect(area.value).toBeTruthy();
      expect(area.label).toBeTruthy();
    });
  });

  it("should have symptom durations defined", () => {
    expect(SYMPTOM_DURATIONS.length).toBe(5);
    SYMPTOM_DURATIONS.forEach((d) => {
      expect(d.value).toBeTruthy();
      expect(d.label).toBeTruthy();
    });
  });

  it("should have 40 supported languages", () => {
    expect(SUPPORTED_LANGUAGES.length).toBe(40);
    SUPPORTED_LANGUAGES.forEach((lang) => {
      expect(lang.code).toBeTruthy();
      expect(lang.label).toBeTruthy();
    });
  });

  it("should include English as a supported language", () => {
    const english = SUPPORTED_LANGUAGES.find((l) => l.code === "en");
    expect(english).toBeDefined();
    expect(english?.label).toBe("English");
  });

  it("should include Swahili for East African health workers", () => {
    const swahili = SUPPORTED_LANGUAGES.find((l) => l.code === "sw");
    expect(swahili).toBeDefined();
    expect(swahili?.label).toBe("Kiswahili");
  });
});

describe("CaseRecord structure", () => {
  it("should create a valid case record", () => {
    const patientInfo: PatientInfo = {
      age: 35,
      sex: "female",
      bodyArea: "forearm",
      symptomDuration: "1_to_3_days",
      notes: "Red rash on forearm",
    };

    const diagnosis: DiagnosisResult = {
      conditionName: "Contact Dermatitis",
      severity: "moderate",
      confidence: "high",
      description: "Inflammatory skin condition caused by contact with an irritant or allergen.",
      recommendedActions: [
        "Clean affected area with mild soap and water",
        "Apply topical corticosteroid cream",
        "Avoid contact with suspected irritant",
      ],
      referralRequired: false,
    };

    const caseRecord: CaseRecord = {
      id: "test-123",
      patientInfo,
      diagnosis,
      photoUri: "file:///test/image.jpg",
      createdAt: new Date().toISOString(),
      followUpStatus: "none",
    };

    expect(caseRecord.id).toBe("test-123");
    expect(caseRecord.patientInfo.age).toBe(35);
    expect(caseRecord.patientInfo.sex).toBe("female");
    expect(caseRecord.patientInfo.bodyArea).toBe("forearm");
    expect(caseRecord.diagnosis.severity).toBe("moderate");
    expect(caseRecord.diagnosis.recommendedActions.length).toBe(3);
    expect(caseRecord.diagnosis.referralRequired).toBe(false);
    expect(caseRecord.followUpStatus).toBe("none");
  });

  it("should handle critical severity with referral", () => {
    const diagnosis: DiagnosisResult = {
      conditionName: "Severe Burns",
      severity: "critical",
      confidence: "high",
      description: "Third-degree burns requiring immediate medical attention.",
      recommendedActions: [
        "Do not apply ice or ointments",
        "Cover with clean, dry cloth",
        "Transport to nearest health facility immediately",
      ],
      referralRequired: true,
      referralReason: "Requires immediate hospital care for burn treatment",
    };

    expect(diagnosis.severity).toBe("critical");
    expect(diagnosis.referralRequired).toBe(true);
    expect(diagnosis.referralReason).toBeTruthy();
    expect(SEVERITY_CONFIG[diagnosis.severity].label).toBe("Critical — Refer");
  });

  it("should validate severity config colors are hex codes", () => {
    Object.values(SEVERITY_CONFIG).forEach((config) => {
      expect(config.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(config.bgColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });
  });
});
