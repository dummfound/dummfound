import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createRadioEngine } from "../lib/radioEngine";

const RadioContext = createContext(null);

export const useRadio = () => {
  const ctx = useContext(RadioContext);
  if (!ctx) throw new Error("useRadio must be used within RadioProvider");
  return ctx;
};

const IDLE = { playing: false, loading: false, reconnecting: false };

export const RadioProvider = ({ children }) => {
  const audioRef = useRef(null);
  const engineRef = useRef(null);
  const [{ playing, loading }, setState] = useState(IDLE);

  useEffect(() => {
    const engine = createRadioEngine(audioRef.current, setState);
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const togglePlay = useCallback(() => engineRef.current?.toggle(), []);
  const value = useMemo(
    () => ({ playing, loading, togglePlay }),
    [playing, loading, togglePlay],
  );

  return (
    <RadioContext.Provider value={value}>
      {children}
      <audio ref={audioRef} preload="none" />
    </RadioContext.Provider>
  );
};
