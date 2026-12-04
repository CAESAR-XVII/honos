import { useEffect, useRef } from 'react';
import type { ActNumber, DecisionsRecord, Direction, WorldNpc, WorldPickup, ZoneId } from '../types/game';
import { retroAudio } from '../game/audio';
import { ParticlePool, renderWorld } from '../game/pixelRenderer';
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  PLAYER_SPAWN,
  TILE_SIZE,
  WORLD_NPCS,
  WORLD_PICKUPS,
  createRomaTilemap,
  getActiveRoadblockGuards,
  getZoneForTile,
  isTileWalkable,
} from '../game/worldMap';

export interface VirtualInputRef {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  interactQueued: boolean;
}

interface GameCanvasProps {
  isTitleMode: boolean;
  isInputLocked: boolean;
  currentAct: ActNumber;
  decisions: DecisionsRecord;
  collectedItemIds: string[];
  discoveredClues: string[];
  resetToken: number;
  virtualInputRef: React.MutableRefObject<VirtualInputRef>;
  onZoneChange: (zone: ZoneId) => void;
  onInteractNpc: (npc: WorldNpc) => void;
  onInteractPickup: (pickup: WorldPickup) => void;
}

const MOVE_SPEED_TILES_PER_SEC = 5.4;

export function GameCanvas({
  isTitleMode,
  isInputLocked,
  currentAct,
  decisions,
  collectedItemIds,
  discoveredClues,
  resetToken,
  virtualInputRef,
  onZoneChange,
  onInteractNpc,
  onInteractPickup,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridRef = useRef(createRomaTilemap());
  const particlesRef = useRef(new ParticlePool());

  // Mutable refs so rAF loop never tears down or causes 60Hz React re-renders
  const latestPropsRef = useRef({
    isTitleMode,
    isInputLocked,
    currentAct,
    decisions,
    collectedItemIds,
    discoveredClues,
    onZoneChange,
    onInteractNpc,
    onInteractPickup,
  });

  latestPropsRef.current = {
    isTitleMode,
    isInputLocked,
    currentAct,
    decisions,
    collectedItemIds,
    discoveredClues,
    onZoneChange,
    onInteractNpc,
    onInteractPickup,
  };

  const simRef = useRef({
    playerX: PLAYER_SPAWN.x,
    playerY: PLAYER_SPAWN.y,
    facing: 'down' as Direction,
    walkPhase: 0,
    stepSoundCooldown: 0,
    cameraX: PLAYER_SPAWN.x * TILE_SIZE,
    cameraY: PLAYER_SPAWN.y * TILE_SIZE,
    lastZone: 'foro' as ZoneId,
    time: 0,
  });

  // Reset player position when starting a brand-new game
  useEffect(() => {
    simRef.current.playerX = PLAYER_SPAWN.x;
    simRef.current.playerY = PLAYER_SPAWN.y;
    simRef.current.facing = 'down';
    simRef.current.walkPhase = 0;
    simRef.current.lastZone = 'foro';
  }, [resetToken]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const heldKeys = new Set<string>();
    let interactJustPressed = false;

    const findNearestInteractable = (): { npc?: WorldNpc; pickup?: WorldPickup; label: string } | null => {
      const sim = simRef.current;
      const props = latestPropsRef.current;
      const facingOffsets: Record<Direction, [number, number]> = {
        up: [0, -1],
        down: [0, 1],
        left: [-1, 0],
        right: [1, 0],
      };
      const [fx, fy] = facingOffsets[sim.facing];
      const lookX = sim.playerX + fx * 0.9;
      const lookY = sim.playerY + fy * 0.9;

      // Priority 1: Pickups within reach
      let bestPickup: WorldPickup | undefined;
      let bestPickupDist = 1.45;
      for (const p of WORLD_PICKUPS) {
        if (p.kind !== 'album' && props.collectedItemIds.includes(p.itemId)) continue;
        const dist = Math.hypot(p.x - lookX, p.y - lookY);
        const directDist = Math.hypot(p.x - sim.playerX, p.y - sim.playerY);
        const effDist = Math.min(dist, directDist);
        if (effDist < bestPickupDist) {
          bestPickupDist = effDist;
          bestPickup = p;
        }
      }
      if (bestPickup) {
        return { pickup: bestPickup, label: bestPickup.label };
      }

      // Priority 2: NPCs / Tribunal / Podio / Active roadblock guards within reach
      let bestNpc: WorldNpc | undefined;
      let bestNpcDist = 1.65;
      const allInteractableNpcs = [...WORLD_NPCS, ...getActiveRoadblockGuards(props.decisions)];
      for (const npc of allInteractableNpcs) {
        const dist = Math.hypot(npc.x - lookX, npc.y - lookY);
        const directDist = Math.hypot(npc.x - sim.playerX, npc.y - sim.playerY);
        const effDist = Math.min(dist, directDist);
        if (effDist < bestNpcDist) {
          bestNpcDist = effDist;
          bestNpc = npc;
        }
      }
      if (bestNpc) {
        return { npc: bestNpc, label: bestNpc.name };
      }

      return null;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key)) {
        if (!latestPropsRef.current.isTitleMode && !latestPropsRef.current.isInputLocked) {
          e.preventDefault();
        }
        heldKeys.add(key);
      } else if (key === ' ' || key === 'enter' || key === 'e') {
        if (!latestPropsRef.current.isTitleMode && !latestPropsRef.current.isInputLocked && !e.repeat) {
          e.preventDefault();
          interactJustPressed = true;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      heldKeys.delete(e.key.toLowerCase());
    };

    const clearInputs = () => {
      heldKeys.clear();
      virtualInputRef.current.up = false;
      virtualInputRef.current.down = false;
      virtualInputRef.current.left = false;
      virtualInputRef.current.right = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', clearInputs);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    let rafId = 0;
    let lastTs = performance.now();
    let lastRenderTs = 0;
    let lastStateSig = '';

    const frame = (ts: number) => {
      const rawDt = (ts - lastTs) / 1000;
      lastTs = ts;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      const props = latestPropsRef.current;
      const sim = simRef.current;
      sim.time += dt;

      const rect = canvas.getBoundingClientRect();
      const viewW = Math.max(320, rect.width);
      const viewH = Math.max(240, rect.height);
      const scale = viewW < 640 ? 2 : 3;

      const vInput = virtualInputRef.current;
      let isActivelyMoving = false;

      if (props.isTitleMode) {
        // Gentle live camera tour panning over Forum, Tiber Emporium, and Capitoline Hill
        const tourX = 16 * TILE_SIZE + Math.sin(sim.time * 0.16) * (13 * TILE_SIZE);
        const tourY = 14 * TILE_SIZE + Math.cos(sim.time * 0.13) * (6 * TILE_SIZE);
        sim.cameraX = Math.max(0, Math.min(MAP_WIDTH * TILE_SIZE - viewW / scale, tourX - viewW / (2 * scale)));
        sim.cameraY = Math.max(0, Math.min(MAP_HEIGHT * TILE_SIZE - viewH / scale, tourY - viewH / (2 * scale)));
      } else if (!props.isInputLocked) {
        let dx = 0;
        let dy = 0;
        if (heldKeys.has('arrowup') || heldKeys.has('w') || vInput.up) dy -= 1;
        if (heldKeys.has('arrowdown') || heldKeys.has('s') || vInput.down) dy += 1;
        if (heldKeys.has('arrowleft') || heldKeys.has('a') || vInput.left) dx -= 1;
        if (heldKeys.has('arrowright') || heldKeys.has('d') || vInput.right) dx += 1;

        if (dx !== 0 || dy !== 0) {
          isActivelyMoving = true;
          const len = Math.hypot(dx, dy);
          dx /= len;
          dy /= len;

          if (Math.abs(dx) > Math.abs(dy)) {
            sim.facing = dx > 0 ? 'right' : 'left';
          } else {
            sim.facing = dy > 0 ? 'down' : 'up';
          }

          const step = MOVE_SPEED_TILES_PER_SEC * dt;
          const tryX = sim.playerX + dx * step;
          const tryY = sim.playerY + dy * step;

          // Smooth bounding-box tile collision (player feet radius ~0.28 tiles)
          const canStandAt = (pxPos: number, pyPos: number): boolean => {
            const r = 0.28;
            const corners = [
              [pxPos - r, pyPos - r],
              [pxPos + r, pyPos - r],
              [pxPos - r, pyPos + r],
              [pxPos + r, pyPos + r],
            ];
            return corners.every(([cx, cy]) =>
              isTileWalkable(Math.floor(cx + 0.5), Math.floor(cy + 0.5), gridRef.current, props.decisions),
            );
          };

          let moved = false;
          if (canStandAt(tryX, sim.playerY)) {
            sim.playerX = tryX;
            moved = true;
          }
          if (canStandAt(sim.playerX, tryY)) {
            sim.playerY = tryY;
            moved = true;
          }

          if (moved) {
            sim.walkPhase += step * 3.1;
            sim.stepSoundCooldown -= dt;
            if (sim.stepSoundCooldown <= 0) {
              retroAudio.playStep();
              sim.stepSoundCooldown = 0.28;
              particlesRef.current.spawn(
                (sim.playerX + 0.5) * TILE_SIZE,
                (sim.playerY + 0.85) * TILE_SIZE,
                (Math.random() - 0.5) * 8,
                -4 - Math.random() * 5,
                0.35,
                '#D7C7A8',
              );
            }
          }
        } else {
          sim.walkPhase = 0;
        }

        // Zone change detection (throttled strictly to discrete changes)
        const currentZone = getZoneForTile(Math.round(sim.playerX), Math.round(sim.playerY));
        if (currentZone !== sim.lastZone) {
          sim.lastZone = currentZone;
          props.onZoneChange(currentZone);
        }

        // Handle interact trigger (edge-triggered)
        if (interactJustPressed || vInput.interactQueued) {
          interactJustPressed = false;
          vInput.interactQueued = false;
          const target = findNearestInteractable();
          if (target?.pickup) {
            retroAudio.playPickup();
            props.onInteractPickup(target.pickup);
          } else if (target?.npc) {
            retroAudio.playBlip();
            props.onInteractNpc(target.npc);
          }
        }
      } else {
        // Clear queued interact if modal/dialogue is open
        interactJustPressed = false;
        vInput.interactQueued = false;
      }

      if (!props.isTitleMode) {
        const targetCamX = Math.max(
          0,
          Math.min(MAP_WIDTH * TILE_SIZE - viewW / scale, (sim.playerX + 0.5) * TILE_SIZE - viewW / (2 * scale)),
        );
        const targetCamY = Math.max(
          0,
          Math.min(MAP_HEIGHT * TILE_SIZE - viewH / scale, (sim.playerY + 0.5) * TILE_SIZE - viewH / (2 * scale)),
        );
        const lerp = 1 - Math.exp(-9 * dt);
        sim.cameraX += (targetCamX - sim.cameraX) * lerp;
        sim.cameraY += (targetCamY - sim.cameraY) * lerp;
      }

      particlesRef.current.update(dt);

      const nearby = !props.isTitleMode && !props.isInputLocked ? findNearestInteractable() : null;
      const stateSig = `${props.isTitleMode}-${props.isInputLocked}-${props.currentAct}-${props.decisions[1] ?? ''}-${props.decisions[2] ?? ''}-${props.decisions[3] ?? ''}-${props.collectedItemIds.length}-${props.discoveredClues.length}-${nearby?.label ?? ''}-${viewW}x${viewH}`;

      // Responsive repaint cadence: 30fps while moving, ~6-8fps for gentle idle water/glint ticks
      const minIntervalMs = isActivelyMoving ? 33 : props.isTitleMode ? 120 : 160;
      const shouldRender = stateSig !== lastStateSig || ts - lastRenderTs >= minIntervalMs;

      if (shouldRender) {
        lastRenderTs = ts;
        lastStateSig = stateSig;
        renderWorld(
          ctx,
          viewW,
          viewH,
          {
            grid: gridRef.current,
            playerX: sim.playerX,
            playerY: sim.playerY,
            playerFacing: sim.facing,
            walkPhase: sim.walkPhase,
            cameraX: sim.cameraX,
            cameraY: sim.cameraY,
            time: sim.time,
            currentAct: props.currentAct,
            decisions: props.decisions,
            collectedItemIds: props.collectedItemIds,
            discoveredClues: props.discoveredClues,
            isTitleMode: props.isTitleMode,
            nearbyInteractLabel: nearby?.label ?? null,
          },
          particlesRef.current,
        );
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', clearInputs);
    };
  }, [virtualInputRef]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="roma-canvas"
      className="pixel-canvas block h-full w-full"
      aria-label="Mappa interattiva in pixel art di Roma nel 63 a.C."
    />
  );
}
