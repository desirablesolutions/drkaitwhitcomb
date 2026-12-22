import { useEffect, useMemo, useRef, useState } from "react";
import { NavigatorActions } from "@/includes/navigator/NavigatorActions";
import { NavigatorCover } from "@/includes/navigator/NavigatorCover";
import { NavigatorContainer } from "@/includes/navigator/NavigatorContainer";
import { useConfiguration } from "@/hooks/useConfiguration";

export interface Props {
  actions?: any[];
}

type ThemeMode = "dark" | "light" | "system";
type NavPos = { left: number; top: number };

const STORAGE_KEY = "theme" as const;
const POS_STORAGE_KEY = "navigator:pos:v3" as const;
const NAV_SIZE = 44; // matches w-11 h-11
const EDGE_PAD = 12;

function prefersDark() {
  if (typeof window === "undefined") return false;
  return (
    !!window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

function applyTheme(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (mode === "system") {
    const systemDark = prefersDark();
    root.classList.toggle("dark", systemDark);
    root.style.colorScheme = systemDark ? "dark" : "light";
    return;
  }
  const isDark = mode === "dark";
  root.classList.toggle("dark", isDark);
  root.style.colorScheme = isDark ? "dark" : "light";
}

function currentMode(): ThemeMode {
  if (typeof window === "undefined") return "system";
  const stored = (localStorage.getItem(STORAGE_KEY) as ThemeMode | null);
  return stored ?? "system";
}

function effectiveIsDark(mode: ThemeMode): boolean {
  return mode === "dark" || (mode === "system" && prefersDark());
}

function clampPos(next: NavPos): NavPos {
  if (typeof window === "undefined") return next;
  const maxLeft = Math.max(EDGE_PAD, window.innerWidth - EDGE_PAD - NAV_SIZE);
  const maxTop = Math.max(EDGE_PAD, window.innerHeight - EDGE_PAD - NAV_SIZE);
  return {
    left: Math.max(EDGE_PAD, Math.min(maxLeft, Math.round(next.left))),
    top: Math.max(EDGE_PAD, Math.min(maxTop, Math.round(next.top))),
  };
}

function defaultCenterRight(): NavPos {
  if (typeof window === "undefined") return { left: 300, top: 300 };
  const fontSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const rightMargin = Math.round(fontSize * 4); // 4em from right edge
  return clampPos({
    left: window.innerWidth - rightMargin - NAV_SIZE,
    top: (window.innerHeight - NAV_SIZE) / 2,
  });
}

function SunIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 rounded-full h-5">
      <path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z" />
      <path fillRule="evenodd" d="M12 2a.75.75 0 0 1 .75.75V5a.75.75 0 0 1-1.5 0V2.75A.75.75 0 0 1 12 2Zm0 17a.75.75 0 0 1 .75.75V22a.75.75 0 0 1-1.5 0v-2.25A.75.75 0 0 1 12 19Zm10-7a.75.75 0 0 1-.75.75H19a.75.75 0 0 1 0-1.5h2.25A.75.75 0 0 1 22 12ZM6 12a.75.75 0 0 1-.75.75H3a.75.75 0 0 1 0-1.5h2.25A.75.75 0 0 1 6 12Zm12.364 6.364a.75.75 0 0 1-1.06 0l-1.591-1.591a.75.75 0 1 1 1.06-1.06l1.591 1.59a.75.75 0 0 1 0 1.061Zm-9.778-9.778a.75.75 0 0 1-1.06 0L5.935 6.995a.75.75 0 0 1 1.06-1.06l1.591 1.591a.75.75 0 0 1 0 1.06Zm9.778-6.364a.75.75 0 0 1 0 1.06l-1.591 1.591a.75.75 0 1 1-1.06-1.06l1.59-1.591a.75.75 0 0 1 1.061 0Zm-9.778 9.778a.75.75 0 0 1 0 1.06l-1.591 1.591a.75.75 0 0 1-1.06-1.06l1.591-1.59a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 rounded-full h-5">
      <path d="M21.752 15.002A9.718 9.718 0 0 1 12.001 22C6.477 22 2 17.523 2 12c0-4.03 2.37-7.5 5.78-9.053.414-.19.88.136.8.582a8.5 8.5 0 0 0 10.89 10.89c.446-.08.772.386.582.8Z" />
    </svg>
  );
}

export default function Navigator({ actions: propActions }: Props) {
  const { navigator } = useConfiguration();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<ThemeMode>("system");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<NavPos | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragState = useRef<{
    startX: number;
    startY: number;
    startLeft: number;
    startTop: number;
    dragging: boolean;
    moved: boolean;
  }>({
    startX: 0,
    startY: 0,
    startLeft: 0,
    startTop: 0,
    dragging: false,
    moved: false,
  });

  const openMenu = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpen(true);
  };

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  // Initialize theme from storage or system
  useEffect(() => {
    const initial = currentMode();
    setMode(initial);
    applyTheme(initial);
  }, []);

  // Initialize free 2D position on mount; default to center-right with 4em edge margin
  useEffect(() => {
    let initial: NavPos | null = null;
    try {
      const raw = localStorage.getItem(POS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Number.isFinite(parsed?.left) && Number.isFinite(parsed?.top)) {
          initial = clampPos({ left: parsed.left, top: parsed.top });
        }
      }
    } catch {}
    setPos(initial ?? defaultCenterRight());

    const handleResize = () => {
      setPos((prev) => (prev == null ? defaultCenterRight() : clampPos(prev)));
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Persist position when moved
  useEffect(() => {
    if (pos != null && typeof window !== "undefined") {
      try {
        localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(pos));
      } catch {}
    }
  }, [pos]);

  const toggleTheme = () => {
    const current = currentMode();
    if (current === "system") {
      const next: ThemeMode = prefersDark() ? "light" : "dark";
      localStorage.setItem(STORAGE_KEY, next);
      applyTheme(next);
      setMode(next);
      return;
    }
    const next: ThemeMode = current === "dark" ? "light" : "dark";
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
    setMode(next);
  };

  const finalActions = useMemo(() => {
    const base = (propActions && propActions.length ? propActions : navigator?.actions) || [];
    const isDark = effectiveIsDark(mode);
    const themeAction = {
      label: isDark ? "Light" : "Dark",
      icon: isDark ? <SunIcon /> : <MoonIcon />,
      onClick: toggleTheme,
      className:
        "w-10 h-10 p-0 rounded-full bg-white text-slate-900 dark:bg-neutral-900 dark:text-yellow-300 border border-gray-300 dark:border-neutral-700",
    };
    return [...base, themeAction];
  }, [propActions, navigator?.actions, mode]);

  // Free 2D drag (X + Y axes) clamped inside viewport
  const onCoverPointerDown = (e: React.PointerEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      startLeft: rect.left,
      startTop: rect.top,
      dragging: true,
      moved: false,
    };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);

    const handleMove = (ev: PointerEvent) => {
      if (!dragState.current.dragging) return;
      const deltaX = ev.clientX - dragState.current.startX;
      const deltaY = ev.clientY - dragState.current.startY;
      if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
        dragState.current.moved = true;
      }
      setPos(
        clampPos({
          left: dragState.current.startLeft + deltaX,
          top: dragState.current.startTop + deltaY,
        }),
      );
      ev.preventDefault();
    };
    const end = () => {
      const wasMoved = dragState.current.moved;
      dragState.current.dragging = false;
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (!wasMoved) {
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("pointermove", handleMove, { passive: false });
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  if (pos == null) return null;

  return (
    <NavigatorContainer
      ref={containerRef}
      style={{ left: pos.left, top: pos.top }}
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
      aria-label="Navigator speed dial"
    >
      <NavigatorActions actions={finalActions} open={open} />
      <NavigatorCover
        onPointerDown={onCoverPointerDown}
        onMouseEnter={openMenu}
        title={open ? "Close quick actions" : "Open quick actions"}
      />
    </NavigatorContainer>
  );
}
