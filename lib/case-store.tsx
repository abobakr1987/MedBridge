import React, { createContext, useContext, useReducer, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { CaseRecord, AppSettings } from "./types";

const CASES_KEY = "@medbridge_cases";
const SETTINGS_KEY = "@medbridge_settings";

const DEFAULT_SETTINGS: AppSettings = {
  language: "en",
  languageLabel: "English",
  modelDownloaded: true,
  modelVersion: "Gemma 4 E4B",
};

interface StoreState {
  cases: CaseRecord[];
  settings: AppSettings;
  isLoaded: boolean;
}

type StoreAction =
  | { type: "SET_CASES"; cases: CaseRecord[] }
  | { type: "ADD_CASE"; caseRecord: CaseRecord }
  | { type: "UPDATE_CASE"; id: string; updates: Partial<CaseRecord> }
  | { type: "DELETE_CASE"; id: string }
  | { type: "SET_SETTINGS"; settings: AppSettings }
  | { type: "SET_LOADED" };

function storeReducer(state: StoreState, action: StoreAction): StoreState {
  switch (action.type) {
    case "SET_CASES":
      return { ...state, cases: action.cases };
    case "ADD_CASE":
      return { ...state, cases: [action.caseRecord, ...state.cases] };
    case "UPDATE_CASE":
      return {
        ...state,
        cases: state.cases.map((c) =>
          c.id === action.id ? { ...c, ...action.updates } : c
        ),
      };
    case "DELETE_CASE":
      return { ...state, cases: state.cases.filter((c) => c.id !== action.id) };
    case "SET_SETTINGS":
      return { ...state, settings: action.settings };
    case "SET_LOADED":
      return { ...state, isLoaded: true };
    default:
      return state;
  }
}

interface StoreContextValue {
  state: StoreState;
  addCase: (caseRecord: CaseRecord) => Promise<void>;
  updateCase: (id: string, updates: Partial<CaseRecord>) => Promise<void>;
  deleteCase: (id: string) => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  getTodayCases: () => CaseRecord[];
  getCriticalCases: () => CaseRecord[];
  getPendingFollowUps: () => CaseRecord[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function CaseStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(storeReducer, {
    cases: [],
    settings: DEFAULT_SETTINGS,
    isLoaded: false,
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [casesJson, settingsJson] = await Promise.all([
        AsyncStorage.getItem(CASES_KEY),
        AsyncStorage.getItem(SETTINGS_KEY),
      ]);
      if (casesJson) {
        dispatch({ type: "SET_CASES", cases: JSON.parse(casesJson) });
      }
      if (settingsJson) {
        dispatch({ type: "SET_SETTINGS", settings: { ...DEFAULT_SETTINGS, ...JSON.parse(settingsJson) } });
      }
      dispatch({ type: "SET_LOADED" });
    } catch (e) {
      console.error("Failed to load data:", e);
      dispatch({ type: "SET_LOADED" });
    }
  }

  const saveCases = useCallback(async (cases: CaseRecord[]) => {
    try {
      await AsyncStorage.setItem(CASES_KEY, JSON.stringify(cases));
    } catch (e) {
      console.error("Failed to save cases:", e);
    }
  }, []);

  const addCase = useCallback(async (caseRecord: CaseRecord) => {
    dispatch({ type: "ADD_CASE", caseRecord });
    const updated = [caseRecord, ...state.cases];
    await saveCases(updated);
  }, [state.cases, saveCases]);

  const updateCase = useCallback(async (id: string, updates: Partial<CaseRecord>) => {
    dispatch({ type: "UPDATE_CASE", id, updates });
    const updated = state.cases.map((c) => (c.id === id ? { ...c, ...updates } : c));
    await saveCases(updated);
  }, [state.cases, saveCases]);

  const deleteCase = useCallback(async (id: string) => {
    dispatch({ type: "DELETE_CASE", id });
    const updated = state.cases.filter((c) => c.id !== id);
    await saveCases(updated);
  }, [state.cases, saveCases]);

  const updateSettings = useCallback(async (updates: Partial<AppSettings>) => {
    const newSettings = { ...state.settings, ...updates };
    dispatch({ type: "SET_SETTINGS", settings: newSettings });
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
    } catch (e) {
      console.error("Failed to save settings:", e);
    }
  }, [state.settings]);

  const getTodayCases = useCallback(() => {
    const today = new Date().toISOString().split("T")[0];
    return state.cases.filter((c) => c.createdAt.startsWith(today));
  }, [state.cases]);

  const getCriticalCases = useCallback(() => {
    return state.cases.filter((c) => c.diagnosis.severity === "critical");
  }, [state.cases]);

  const getPendingFollowUps = useCallback(() => {
    return state.cases.filter((c) => c.followUpStatus === "pending");
  }, [state.cases]);

  return (
    <StoreContext.Provider
      value={{
        state,
        addCase,
        updateCase,
        deleteCase,
        updateSettings,
        getTodayCases,
        getCriticalCases,
        getPendingFollowUps,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useCaseStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useCaseStore must be used within CaseStoreProvider");
  }
  return context;
}
