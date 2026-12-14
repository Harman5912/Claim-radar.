import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DashboardSummary } from '../types';
import { api } from '../services/api';

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'info' | 'error';
  title: string;
  description?: string;
  amount?: number;
}

interface DemoContextType {
  demoMode: boolean;
  setDemoMode: (enabled: boolean) => void;
  speed: number;
  setSpeed: (speed: number) => Promise<void>;
  advanceHours: (hours: number) => Promise<void>;
  resetDemo: () => Promise<void>;
  currentTime: Date;
  summary: DashboardSummary | null;
  refreshSummary: () => Promise<void>;
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  isLiveDemoRunning: boolean;
  startLiveDemo: () => void;
  stopLiveDemo: () => void;
  liveDemoStep: number;
  setLiveDemoStep: (step: number) => void;
}

const DemoContext = createContext<DemoContextType | undefined>(undefined);

export const DemoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [demoMode, setDemoMode] = useState<boolean>(true); // default true for high visibility in presentations
  const [speed, setSpeedState] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLiveDemoRunning, setIsLiveDemoRunning] = useState(false);
  const [liveDemoStep, setLiveDemoStep] = useState(0);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshSummary = useCallback(async () => {
    try {
      const data = await api.getDashboardSummary();
      setSummary(data);
      if (data.clockTime) {
        setCurrentTime(new Date(data.clockTime));
      }
      setSpeedState(data.speedMultiplier || 1);
    } catch (err) {
      console.error('Failed to fetch summary:', err);
    }
  }, []);

  useEffect(() => {
    refreshSummary();
    const interval = setInterval(() => {
      // Local tick for real-time countdown smooth rendering
      setCurrentTime((prev) => new Date(prev.getTime() + 1000 * speed));
    }, 1000);
    return () => clearInterval(interval);
  }, [refreshSummary, speed]);

  const setSpeed = async (newSpeed: number) => {
    setSpeedState(newSpeed);
    try {
      await api.setDemoSpeed(newSpeed);
      await refreshSummary();
      addToast({
        type: 'info',
        title: `Time Warped to ${newSpeed}x`,
        description: `Demo clock is running at ${newSpeed}x speed multiplier.`,
      });
    } catch (e) {
      console.error(e);
    }
  };

  const advanceHours = async (hours: number) => {
    try {
      const res = await api.advanceDemoHours(hours);
      if (res.summary) setSummary(res.summary);
      if (res.newClock) setCurrentTime(new Date(res.newClock));
      addToast({
        type: 'warning',
        title: `Fast Forwarded +${hours} Hours`,
        description: `Simulated deadline engine evaluated all claim states.`,
      });
    } catch (e) {
      console.error(e);
    }
  };

  const resetDemo = async () => {
    try {
      await api.resetDemo();
      await refreshSummary();
      addToast({
        type: 'success',
        title: 'Demo Environment Reset',
        description: 'Returned all return records, scenarios, and financial KPIs to seed state.',
      });
    } catch (e) {
      console.error(e);
    }
  };

  const startLiveDemo = () => {
    setIsLiveDemoRunning(true);
    setLiveDemoStep(1);
  };

  const stopLiveDemo = () => {
    setIsLiveDemoRunning(false);
    setLiveDemoStep(0);
  };

  return (
    <DemoContext.Provider
      value={{
        demoMode,
        setDemoMode,
        speed,
        setSpeed,
        advanceHours,
        resetDemo,
        currentTime,
        summary,
        refreshSummary,
        toasts,
        addToast,
        removeToast,
        isLiveDemoRunning,
        startLiveDemo,
        stopLiveDemo,
        liveDemoStep,
        setLiveDemoStep,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
};

export const useDemo = () => {
  const context = useContext(DemoContext);
  if (!context) throw new Error('useDemo must be used within DemoProvider');
  return context;
};
