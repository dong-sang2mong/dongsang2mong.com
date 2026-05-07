import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { io, Socket } from 'socket.io-client';
import type { OverlayType } from '../types';
import { MODEL_CONFIGS } from '../config/modelConfig';

interface Props {
  onObjectClick: (type: OverlayType) => void;
  onExit: () => void;
  playerName: string;
  playerColor: string;
}

interface RemotePlayer {
  group: THREE.Group;
  bodyMesh: THREE.Mesh;
  bubbleSprite: THREE.Sprite | null;
  targetPos: THREE.Vector3;
  message: string | null;
}

interface PlayerData {
  id: string;
  name: string;
  color: string;
  targetPosition: { x: number; y: number; z: number };
  message: string | null;
}

// ── Sprite helpers ────────────────────────────────────────────────────────────

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function makeLabelSprite(text: string): THREE.Sprite {
  const lines = text.split('\n');
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = lines.length > 1 ? 80 : 56;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  roundRect(ctx, 0, 0, canvas.width, canvas.height, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lineH = 28;
  const startY = (canvas.height - (lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => ctx.fillText(line, 128, startY + i * lineH));
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthTest: false })
  );
  sprite.scale.set(6, lines.length > 1 ? 2.2 : 1.5, 1);
  return sprite;
}

function makeNameSprite(name: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 56;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 56);
  ctx.fillStyle = 'rgba(20,20,40,0.82)';
  roundRect(ctx, 4, 4, 248, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.substring(0, 10), 128, 28);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthTest: false })
  );
  sprite.scale.set(3, 0.85, 1);
  return sprite;
}

function makeChatBubble(text: string): THREE.Sprite {
  const display = text.length > 20 ? text.substring(0, 20) + '…' : text;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 96);
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  roundRect(ctx, 4, 4, 504, 88, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.1)';
  ctx.lineWidth = 2;
  roundRect(ctx, 4, 4, 504, 88, 16);
  ctx.stroke();
  ctx.fillStyle = '#1a1a2e';
  ctx.font = 'bold 26px "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(display, 256, 48);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthTest: false })
  );
  sprite.scale.set(7, 1.5, 1);
  return sprite;
}

function disposeSprite(sprite: THREE.Sprite) {
  (sprite.material as THREE.SpriteMaterial).map?.dispose();
  (sprite.material as THREE.SpriteMaterial).dispose();
}

// ── Player mesh ───────────────────────────────────────────────────────────────

function createPlayerMesh(colorHex: string): THREE.Group {
  const color = new THREE.Color(colorHex);
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 1.4, 0.9),
    new THREE.MeshLambertMaterial({ color })
  );
  body.position.y = 0.7;
  body.castShadow = true;
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.7, 0.7),
    new THREE.MeshLambertMaterial({ color: 0xffaa88 })
  );
  head.position.y = 1.75;
  head.castShadow = true;
  group.add(body, head);
  return group;
}

// ── Emissive highlight for a whole group ─────────────────────────────────────

function setGroupEmissive(group: THREE.Object3D, hex: number) {
  group.traverse(child => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach(m => {
      if (m && 'emissive' in m) (m as THREE.MeshStandardMaterial).emissive.setHex(hex);
    });
  });
}

// ── Scene decoration helpers ──────────────────────────────────────────────────

function makeTree(x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 1.2, 0.4),
    new THREE.MeshLambertMaterial({ color: 0x7a4a2a })
  );
  trunk.position.set(0, 0.6, 0);
  trunk.castShadow = true;
  const leaves = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 2, 1.6),
    new THREE.MeshLambertMaterial({ color: 0x2d6a2d })
  );
  leaves.position.set(0, 2.2, 0);
  leaves.castShadow = true;
  g.add(trunk, leaves);
  g.position.set(x, 0, z);
  return g;
}

function makePath(fromX: number, fromZ: number, toX: number, toZ: number): THREE.Mesh {
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  const len = Math.hypot(dx, dz);
  const mat = new THREE.MeshLambertMaterial({ color: 0x8a8a7a });
  mat.polygonOffset = true;
  mat.polygonOffsetFactor = -1;
  mat.polygonOffsetUnits = -1;
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2, len), mat);
  path.rotation.x = -Math.PI / 2;
  path.rotation.z = Math.atan2(-dx, dz);
  path.position.set((fromX + toX) / 2, 0, (fromZ + toZ) / 2);
  path.receiveShadow = true;
  return path;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function HomeScene({ onObjectClick, onExit, playerName, playerColor }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hint, setHint]       = useState('클릭하여 이동 · 건물 클릭 시 섹션 열림 · Enter로 채팅');
  const [chatMode, setChatMode] = useState(false);
  const [chatInput, setChatInput] = useState('');

  const socketRef        = useRef<Socket | null>(null);
  const playerGroupRef   = useRef<THREE.Group | null>(null);
  const playerBodyRef    = useRef<THREE.Mesh | null>(null);
  const myBubbleRef      = useRef<THREE.Sprite | null>(null);
  const myBubbleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatActiveRef    = useRef(false);
  const chatInputRef     = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chatActiveRef.current = chatMode;
  }, [chatMode]);

  const sendChat = useCallback(() => {
    const msg = chatInput.trim();
    setChatMode(false);
    setChatInput('');
    if (!msg) return;
    socketRef.current?.emit('chat', { message: msg });
    const pg = playerGroupRef.current;
    if (!pg) return;
    if (myBubbleRef.current) { pg.remove(myBubbleRef.current); disposeSprite(myBubbleRef.current); myBubbleRef.current = null; }
    if (myBubbleTimerRef.current) clearTimeout(myBubbleTimerRef.current);
    const bubble = makeChatBubble(msg);
    bubble.position.set(0, 4.5, 0);
    pg.add(bubble);
    myBubbleRef.current = bubble;
    myBubbleTimerRef.current = setTimeout(() => {
      if (myBubbleRef.current && playerGroupRef.current) {
        playerGroupRef.current.remove(myBubbleRef.current);
        disposeSprite(myBubbleRef.current);
        myBubbleRef.current = null;
      }
    }, 10000);
  }, [chatInput]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let mounted = true;

    const w = () => mount.clientWidth  || window.innerWidth;
    const h = () => mount.clientHeight || window.innerHeight;

    // ── Scene ──────────────────────────────────────────────────────────────────
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.FogExp2(0x87ceeb, 0.012);

    const camera = new THREE.PerspectiveCamera(60, w() / h(), 0.1, 200);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w(), h());
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    // ── Lighting ───────────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const sun = new THREE.DirectionalLight(0xfffde7, 1.4);
    sun.position.set(20, 40, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 150;
    sun.shadow.camera.left = sun.shadow.camera.bottom = -60;
    sun.shadow.camera.right = sun.shadow.camera.top = 60;
    scene.add(sun);
    scene.add(new THREE.HemisphereLight(0x87ceeb, 0x3a6a3a, 0.3));

    // ── Ground ─────────────────────────────────────────────────────────────────
    const floorMat = new THREE.MeshLambertMaterial({ color: 0x4a7a3a });
    floorMat.polygonOffset = true; floorMat.polygonOffsetFactor = 4; floorMat.polygonOffsetUnits = 4;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    scene.add(floor);

    const plazaMat = new THREE.MeshLambertMaterial({ color: 0xa0a090 });
    plazaMat.polygonOffset = true; plazaMat.polygonOffsetFactor = 2; plazaMat.polygonOffsetUnits = 2;
    const plaza = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), plazaMat);
    plaza.rotation.x = -Math.PI / 2; plaza.receiveShadow = true;
    scene.add(plaza);

    // Paths from center to first 6 zones (guestbook excluded)
    MODEL_CONFIGS.slice(0, 6).forEach(cfg =>
      scene.add(makePath(0, 0, cfg.position[0], cfg.position[2]))
    );

    // Trees
    const treePosns: [number, number][] = [
      [-30, -30], [30, -30], [-30, 30],
      [-32, 0], [0, 32],
      [-22, 14], [22, 24], [-10, -30], [10, -30],
      [42, -8], [42, 18],
    ];
    treePosns.forEach(([x, z]) => scene.add(makeTree(x, z)));

    // ── Zone objects (GLB + fallback) ─────────────────────────────────────────
    // Meshes registered here are raycasted against; all carry userData.type
    const clickableMeshes: THREE.Mesh[] = [];
    // Root group per zone — used for group-level hover highlight
    const zoneGroups = new Map<string, THREE.Group>();

    const loader = new GLTFLoader();

    MODEL_CONFIGS.forEach(config => {
      const interactive = config.interactive !== false;

      // Root group positioned at zone center
      const group = new THREE.Group();
      group.position.set(...config.position);
      group.userData.type = config.type;
      scene.add(group);
      if (interactive) zoneGroups.set(config.type, group);

      // ── Fallback cube (visible immediately) ──
      const [fw, fh, fd] = config.fallbackSize;
      const fallbackMesh = new THREE.Mesh(
        new THREE.BoxGeometry(fw, fh, fd),
        new THREE.MeshLambertMaterial({ color: config.fallbackColor })
      );
      fallbackMesh.position.y = fh / 2 + 0.3;
      fallbackMesh.castShadow = true;
      fallbackMesh.receiveShadow = true;
      fallbackMesh.userData.type    = config.type;
      fallbackMesh.userData.isFallback = true;
      group.add(fallbackMesh);
      if (interactive) clickableMeshes.push(fallbackMesh);

      // ── Label sprite ──
      const sprite = makeLabelSprite(config.label);
      sprite.position.set(0, config.labelOffset, 0);
      group.add(sprite);

      // ── GLB load ──
      loader.load(
        config.path,
        (gltf) => {
          if (!mounted) return;

          // Remove fallback
          const fb = group.children.find(c => c.userData.isFallback);
          if (fb) {
            group.remove(fb);
            const idx = clickableMeshes.indexOf(fb as THREE.Mesh);
            if (idx !== -1) clickableMeshes.splice(idx, 1);
          }

          const model = gltf.scene;

          // Apply transform from config
          if (typeof config.scale === 'number') {
            model.scale.setScalar(config.scale);
          } else {
            model.scale.set(...config.scale);
          }
          if (config.rotation) {
            model.rotation.set(...config.rotation);
          }

          // Tag every node with type, register meshes for raycasting (interactive only)
          model.userData.type = config.type;
          model.traverse(child => {
            child.userData.type = config.type;
            const mesh = child as THREE.Mesh;
            if (mesh.isMesh) {
              mesh.castShadow    = true;
              mesh.receiveShadow = true;
              if (interactive) clickableMeshes.push(mesh);
            }
          });

          group.add(model);
        },
        undefined,
        (err) => {
          console.warn(`[HomeScene] GLB load failed: ${config.path}`, err);
          // Fallback cube stays visible
        }
      );
    });

    // ── My player ─────────────────────────────────────────────────────────────
    const playerGroup = createPlayerMesh(playerColor);
    const myNameSprite = makeNameSprite(playerName || '나');
    myNameSprite.position.set(0, 3, 0);
    playerGroup.add(myNameSprite);
    playerGroup.position.set(0, 0, 6);
    scene.add(playerGroup);
    playerGroupRef.current  = playerGroup;
    playerBodyRef.current   = playerGroup.children[0] as THREE.Mesh;

    const target    = new THREE.Vector3(0, 0, 6);
    const facing    = new THREE.Vector3(0, 0, -1);
    const smoothCam = new THREE.Vector3(0, 8, 18);
    camera.position.copy(smoothCam);
    camera.lookAt(playerGroup.position);

    // ── Socket.IO ─────────────────────────────────────────────────────────────
    const socketUrl = (import.meta.env.VITE_SOCKET_URL as string | undefined) || 'http://localhost:3001';
    const socket = io(socketUrl, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;
    let mySocketId = '';
    const remotePlayers = new Map<string, RemotePlayer>();

    socket.on('connect', () => {
      mySocketId = socket.id ?? '';
      socket.emit('join', { name: playerName, color: playerColor });
    });

    socket.on('players_update', (allPlayers: Record<string, PlayerData>) => {
      if (!mounted) return;
      const allIds = new Set(Object.keys(allPlayers));
      remotePlayers.forEach((rp, id) => {
        if (!allIds.has(id)) { scene.remove(rp.group); if (rp.bubbleSprite) disposeSprite(rp.bubbleSprite); remotePlayers.delete(id); }
      });
      Object.entries(allPlayers).forEach(([id, data]) => {
        if (id === mySocketId) return;
        if (!remotePlayers.has(id)) {
          const group = createPlayerMesh(data.color);
          const ns = makeNameSprite(data.name);
          ns.position.set(0, 3, 0);
          group.add(ns);
          group.position.set(data.targetPosition.x, 0, data.targetPosition.z);
          scene.add(group);
          remotePlayers.set(id, { group, bodyMesh: group.children[0] as THREE.Mesh, bubbleSprite: null, targetPos: new THREE.Vector3(data.targetPosition.x, 0, data.targetPosition.z), message: null });
        }
        const rp = remotePlayers.get(id)!;
        rp.targetPos.set(data.targetPosition.x, 0, data.targetPosition.z);
        if (data.message !== rp.message) {
          if (rp.bubbleSprite) { rp.group.remove(rp.bubbleSprite); disposeSprite(rp.bubbleSprite); rp.bubbleSprite = null; }
          if (data.message) { const b = makeChatBubble(data.message); b.position.set(0, 4.5, 0); rp.group.add(b); rp.bubbleSprite = b; }
          rp.message = data.message;
        }
      });
    });

    // ── Raycasting ────────────────────────────────────────────────────────────
    const raycaster    = new THREE.Raycaster();
    const ndc          = new THREE.Vector2();
    const floorPlane   = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    let   hoveredGroup: THREE.Group | null = null;

    const onMouseMove = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x =  ((e.clientX - rect.left) / rect.width)  * 2 - 1;
      ndc.y = -((e.clientY - rect.top)  / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);

      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const type = hits[0].object.userData.type as string;
        const newGroup = zoneGroups.get(type) ?? null;
        if (newGroup !== hoveredGroup) {
          if (hoveredGroup) setGroupEmissive(hoveredGroup, 0x000000);
          hoveredGroup = newGroup;
          if (hoveredGroup) setGroupEmissive(hoveredGroup, 0x222222);
        }
        renderer.domElement.style.cursor = 'pointer';
      } else {
        if (hoveredGroup) { setGroupEmissive(hoveredGroup, 0x000000); hoveredGroup = null; }
        renderer.domElement.style.cursor = 'default';
      }
    };

    const onClick = (e: MouseEvent) => {
      if (chatActiveRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x =  ((e.clientX - rect.left) / rect.width)  * 2 - 1;
      ndc.y = -((e.clientY - rect.top)  / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);

      // Check zone objects first
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const type = hits[0].object.userData.type as OverlayType | undefined;
        if (type) { onObjectClick(type); return; }
      }

      // Floor click → move
      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(floorPlane, hit)) {
        target.set(hit.x, 0, hit.z);
        socket.emit('move', { x: hit.x, z: hit.z });
        if (mounted) {
          setHint('이동 중...');
          setTimeout(() => { if (mounted) setHint('클릭하여 이동 · 건물 클릭 시 섹션 열림 · Enter로 채팅'); }, 1200);
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      if (chatActiveRef.current) return;
      if (e.key === 'Enter') {
        chatActiveRef.current = true;
        setChatMode(true);
      }
    };

    const onResize = () => {
      camera.aspect = w() / h();
      camera.updateProjectionMatrix();
      renderer.setSize(w(), h());
    };

    renderer.domElement.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('click',     onClick);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize',   onResize);

    // ── Render loop ───────────────────────────────────────────────────────────
    let last = performance.now();
    let raf: number;

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      const dt  = Math.min((now - last) / 1000, 0.1);
      last = now;

      // My player movement
      const dx   = target.x - playerGroup.position.x;
      const dz   = target.z - playerGroup.position.z;
      const dist = Math.hypot(dx, dz);
      const speed = 8;
      if (dist > 0.08) {
        const step = Math.min(speed * dt, dist);
        playerGroup.position.x += (dx / dist) * step;
        playerGroup.position.z += (dz / dist) * step;
        facing.set(dx / dist, 0, dz / dist);
        playerGroup.rotation.y = Math.atan2(-facing.x, -facing.z);
        if (playerBodyRef.current) playerBodyRef.current.position.y = 0.7 + Math.sin(now * 0.01) * 0.04;
      }

      // Camera
      const camTarget = new THREE.Vector3(
        playerGroup.position.x - facing.x * 14,
        playerGroup.position.y + 9,
        playerGroup.position.z - facing.z * 14
      );
      smoothCam.lerp(camTarget, 0.06);
      camera.position.copy(smoothCam);
      camera.lookAt(playerGroup.position.x, playerGroup.position.y + 1, playerGroup.position.z);

      // Remote players – same speed & threshold as local player
      remotePlayers.forEach((rp) => {
        const cur = rp.group.position;
        const rdx = rp.targetPos.x - cur.x;
        const rdz = rp.targetPos.z - cur.z;
        const rdist = Math.hypot(rdx, rdz);
        if (rdist > 0.08) {
          const step = Math.min(speed * dt, rdist);
          cur.x += (rdx / rdist) * step;
          cur.z += (rdz / rdist) * step;
          // Smooth rotation toward movement direction
          const targetAngle = Math.atan2(-rdx / rdist, -rdz / rdist);
          let da = targetAngle - rp.group.rotation.y;
          while (da >  Math.PI) da -= 2 * Math.PI;
          while (da < -Math.PI) da += 2 * Math.PI;
          rp.group.rotation.y += da * Math.min(1, 10 * dt);
          // Walk animation (body bobbing)
          rp.bodyMesh.position.y = 0.7 + Math.sin(now * 0.01) * 0.04;
        } else {
          // Idle – reset body to rest position
          rp.bodyMesh.position.y = 0.7;
        }
      });

      renderer.render(scene, camera);
    };

    loop();

    // ── Cleanup ───────────────────────────────────────────────────────────────
    return () => {
      mounted = false;
      cancelAnimationFrame(raf);
      renderer.domElement.removeEventListener('mousemove', onMouseMove);
      renderer.domElement.removeEventListener('click',     onClick);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize',   onResize);
      socket.disconnect();
      socketRef.current = null;
      remotePlayers.forEach(rp => { if (rp.bubbleSprite) disposeSprite(rp.bubbleSprite); });
      remotePlayers.clear();
      if (myBubbleTimerRef.current) clearTimeout(myBubbleTimerRef.current);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, [playerName, playerColor, onObjectClick, onExit]);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} />

      <button
        onClick={onExit}
        style={{
          position: 'absolute', top: 16, right: 16,
          background: 'rgba(0,0,0,0.6)', color: '#fff',
          border: '1px solid rgba(255,255,255,0.2)',
          padding: '8px 18px', borderRadius: 8, cursor: 'pointer',
          fontSize: 13, fontWeight: 600, backdropFilter: 'blur(4px)', zIndex: 10,
        }}
      >
        ← 나가기
      </button>

      {chatMode ? (
        <div style={{
          position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', gap: 8, zIndex: 10,
        }}>
          <input
            ref={chatInputRef}
            autoFocus
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
            onKeyDown={e => {
              if (e.isComposing) return;
              if (e.key === 'Enter')  { e.preventDefault(); e.stopPropagation(); sendChat(); }
              if (e.key === 'Escape') { e.stopPropagation(); setChatMode(false); setChatInput(''); }
            }}
            maxLength={40}
            placeholder="메시지 입력... (Enter 전송, ESC 취소)"
            style={{
              width: 300, padding: '8px 14px', borderRadius: 99,
              border: '1px solid rgba(255,255,255,0.25)',
              background: 'rgba(0,0,0,0.72)', color: '#fff',
              fontSize: 13, outline: 'none', backdropFilter: 'blur(4px)',
            }}
          />
          <button
            onClick={sendChat}
            style={{
              padding: '8px 16px', borderRadius: 99,
              background: 'rgba(99,102,241,0.85)', color: '#fff',
              border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
            }}
          >전송</button>
        </div>
      ) : (
        <div style={{
          position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.55)', color: '#fff', fontSize: 13,
          padding: '7px 18px', borderRadius: 99, pointerEvents: 'none',
          whiteSpace: 'nowrap', backdropFilter: 'blur(4px)', zIndex: 10,
        }}>
          {hint}
        </div>
      )}
    </div>
  );
}
