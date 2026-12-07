import { useState, useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';

export interface ActiveDragState {
  itemId: string;
  x: number;
  y: number;
}

interface UsePointerDragOptions {
  onDropInZone: (itemId: string, zoneId: string) => void;
}

/**
 * Unified touch + mouse pointer drag hook with seamless tap-to-select + tap-zone fallback.
 * Filters by active pointerId (multi-touch safe), cleans up listeners on unmount,
 * and suppresses trailing synthetic click after a real drag.
 */
export function usePointerDrag({ onDropInZone }: UsePointerDragOptions) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<ActiveDragState | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const cleanupListenersRef = useRef<(() => void) | null>(null);
  const suppressNextClickRef = useRef(false);

  const findZoneAtPoint = useCallback((x: number, y: number): string | null => {
    const zones = document.querySelectorAll<HTMLElement>('[data-drop-zone]');
    for (const el of zones) {
      const rect = el.getBoundingClientRect();
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
        return el.dataset.dropZone ?? null;
      }
    }
    return null;
  }, []);

  const detachListeners = useCallback(() => {
    cleanupListenersRef.current?.();
    cleanupListenersRef.current = null;
    activePointerIdRef.current = null;
  }, []);

  useEffect(() => detachListeners, [detachListeners]);

  const handleItemPointerDown = useCallback(
    (itemId: string, e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (activePointerIdRef.current !== null) return;

      const pointerId = e.pointerId;
      activePointerIdRef.current = pointerId;
      const startX = e.clientX;
      const startY = e.clientY;
      let hasMoved = false;

      const onMove = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!hasMoved && dist > 8) {
          hasMoved = true;
          setSelectedId(null);
        }
        if (hasMoved) {
          setDragging({ itemId, x: ev.clientX, y: ev.clientY });
        }
      };

      const onUp = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        detachListeners();

        if (hasMoved) {
          suppressNextClickRef.current = true;
          window.setTimeout(() => {
            suppressNextClickRef.current = false;
          }, 0);
          setDragging(null);
          const zoneId = findZoneAtPoint(ev.clientX, ev.clientY);
          if (zoneId) {
            onDropInZone(itemId, zoneId);
          }
        }
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
      cleanupListenersRef.current = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };
    },
    [detachListeners, findZoneAtPoint, onDropInZone]
  );

  const consumeSuppressedClick = useCallback((): boolean => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return true;
    }
    return false;
  }, []);

  const handleItemClick = useCallback(
    (itemId: string) => {
      if (consumeSuppressedClick()) return;
      setSelectedId((prev) => (prev === itemId ? null : itemId));
    },
    [consumeSuppressedClick]
  );

  const handleZoneClick = useCallback(
    (zoneId: string) => {
      if (!selectedId) return;
      onDropInZone(selectedId, zoneId);
      setSelectedId(null);
    },
    [selectedId, onDropInZone]
  );

  const clearSelection = useCallback(() => {
    detachListeners();
    setSelectedId(null);
    setDragging(null);
  }, [detachListeners]);

  return {
    selectedId,
    dragging,
    handleItemPointerDown,
    handleItemClick,
    handleZoneClick,
    consumeSuppressedClick,
    clearSelection,
  };
}
