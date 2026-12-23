* { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; user-select: none; font-family: 'Nunito', sans-serif; }

html, body { height: 100%; overflow: hidden; background: #2a1a0a; }

#app { width: 100%; height: 100vh; position: relative; overflow: hidden; }

.hidden { display: none !important; }

/* ===== START ===== */
.screen { position: absolute; inset: 0; }
#screen-start {
  background: linear-gradient(180deg, #87ceeb 0%, #b8e6f0 45%, #9fd870 100%);
  display: flex; align-items: center; justify-content: center;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Ccircle cx='20' cy='30' r='2' fill='%23ffffff' opacity='0.3'/%3E%3C/svg%3E");
}
.start-inner { text-align: center; padding: 20px; }
.logo {
  font-family: 'Fredoka', sans-serif;
  font-size: clamp(32px, 8vw, 60px);
  font-weight: 700;
  color: #fff;
  text-shadow: 0 2px 0 #b8860b, 4px 4px 0 #d4467e, 0 0 30px rgba(255,255,255,0.6);
  letter-spacing: 2px; margin-bottom: 10px;
}
.subtitle { color: #fff; font-size: 16px; font-weight: 700; text-shadow: 2px 2px 0 rgba(0,0,0,0.25); margin-bottom: 30px; }
#instaInput {
  width: 100%; max-width: 320px; padding: 16px 20px;
  border-radius: 20px; border: 4px solid #fff;
  background: rgba(255,255,255,0.95); font-size: 17px; font-weight: 700;
  text-align: center; margin-bottom: 20px; outline: none;
  color: #3a2a1a; box-shadow: 0 6px 0 rgba(0,0,0,0.15);
}
#instaInput:focus { border-color: #ffd166; }
.btn-primary {
  background: linear-gradient(180deg, #7ed957 0%, #5ab840 100%);
  color: #fff; border: none; padding: 18px 55px;
  font-size: 20px; font-weight: 900; border-radius: 24px;
  cursor: pointer; box-shadow: 0 8px 0 #3a8a2a, 0 12px 30px rgba(0,0,0,0.3);
  letter-spacing: 1px; font-family: 'Fredoka', sans-serif;
}
.btn-primary:active { transform: translateY(4px); box-shadow: 0 4px 0 #3a8a2a; }
.start-note { color: #fff; font-size: 12px; font-weight: 700; margin-top: 16px; text-shadow: 1px 1px 0 rgba(0,0,0,0.2); }

/* ===== GAME ===== */
#screen-game {
  display: flex; flex-direction: column;
  background: linear-gradient(180deg, #7ec8e8 0%, #b8e6f0 35%, #8ed860 70%, #6bbf43 100%);
  position: relative;
}
#screen-game::before {
  content: "";
  position: absolute; inset: 0;
  background-image: 
    radial-gradient(circle at 10% 15%, rgba(255,255,255,0.4) 2px, transparent 3px),
    radial-gradient(circle at 80% 10%, rgba(255,255,255,0.3) 2px, transparent 3px),
    radial-gradient(circle at 50% 25%, rgba(255,255,255,0.25) 1px, transparent 2px);
  pointer-events: none;
  z-index: 0;
}

/* Top HUD */
.top-hud {
  position: absolute; top: 10px; left: 10px; right: 10px;
  display: flex; justify-content: space-between; align-items: flex-start;
  gap: 8px; z-index: 20; pointer-events: none;
}
.top-hud > * { pointer-events: auto; }
.hud-left { display: flex; flex-direction: column; gap: 6px; }
.hud-right { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.hud-pill {
  background: linear-gradient(180deg, #fff8e7 0%, #ffe8c0 100%);
  border: 3px solid #d4a017; border-radius: 14px; padding: 6px 12px;
  box-shadow: 0 3px 0 #b8860b, 0 5px 12px rgba(0,0,0,0.2);
  display: flex; align-items: center; gap: 6px;
}
.hud-icon { font-size: 18px; }
.hud-text { display: flex; flex-direction: column; line-height: 1; }
.hud-label { font-size: 9px; font-weight: 900; color: #8a6a2a; text-transform: uppercase; letter-spacing: 0.5px; }
.hud-value { font-size: 15px; font-weight: 900; color: #d4467e; }
.hud-pill.coins .hud-value { color: #d49a00; }
.hud-pill.cash .hud-value { color: #8e44ad; }
.hud-pill.pop .hud-value { color: #2e7d32; }

.xp-bar {
  position: relative; background: rgba(0,0,0,0.4);
  border-radius: 999px; height: 16px; width: 140px;
  overflow: hidden; border: 2px solid #fff;
}
.xp-fill { height: 100%; background: linear-gradient(90deg, #ffd166, #ffb840); width: 0%; transition: width 0.3s; }
.xp-text {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  font-size: 10px; font-weight: 900; color: #fff; text-shadow: 1px 1px 2px rgba(0,0,0,0.6);
}

/* World */
.world-wrap {
  position: absolute; inset: 0; overflow: auto;
  padding-top: 80px; padding-bottom: 90px;
  display: flex; align-items: center; justify-content: center;
  z-index: 1;
}
.world {
  display: grid; gap: 2px; padding: 20px;
  perspective: 1200px;
  transform: rotateX(0deg);
}

/* === ISOMETRIC CELLS === */
.cell {
  width: 92px; height: 92px; position: relative; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: transform 0.15s;
  overflow: visible;
}
.cell:active { transform: scale(0.95); z-index: 10; }
.cell svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 3px 4px rgba(0,0,0,0.3)); }
.cell .emoji { display: none; }

/* Badge */
.cell .badge {
  position: absolute; top: -4px; right: -4px;
  background: #ff3b6b; color: #fff; font-size: 11px; font-weight: 900;
  padding: 3px 7px; border-radius: 999px; border: 2px solid #fff;
  min-width: 20px; text-align: center; z-index: 5;
  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
}
.cell .badge.ready { background: #7ed957; }
.cell .badge.info { background: #4aa8c0; }

/* Progress bar */
.cell .progress {
  position: absolute; bottom: 6px; left: 12px; right: 12px; height: 8px;
  background: rgba(0,0,0,0.55); border-radius: 999px; overflow: hidden;
  border: 1.5px solid rgba(255,255,255,0.6); z-index: 4;
}
.cell .progress-fill {
  height: 100%; background: linear-gradient(90deg, #7ed957, #ffd166);
  width: 0%; transition: width 0.25s; border-radius: 999px;
}

/* Ready glow */
@keyframes readyPulse {
  0%, 100% { filter: drop-shadow(0 3px 4px rgba(0,0,0,0.3)) drop-shadow(0 0 8px rgba(126,217,87,0.6)); }
  50% { filter: drop-shadow(0 3px 4px rgba(0,0,0,0.3)) drop-shadow(0 0 18px rgba(126,217,87,1)); }
}
.cell.ready svg { animation: readyPulse 1.2s infinite; }

/* Bottom bar */
.bottom-bar {
  position: absolute; bottom: 0; left: 0; right: 0;
  background: linear-gradient(180deg, rgba(90,50,20,0.95), rgba(50,25,10,0.98));
  border-top: 4px solid #d4a017; padding: 10px 8px;
  display: flex; gap: 6px; z-index: 20;
  box-shadow: 0 -4px 20px rgba(0,0,0,0.4); overflow-x: auto;
}
.bottom-bar::-webkit-scrollbar { height: 0; }
.bbtn {
  flex: 1; min-width: 68px;
  background: linear-gradient(180deg, #fff8e7 0%, #ffd87a 100%);
  border: 3px solid #d4a017; border-radius: 14px;
  padding: 8px 4px; display: flex; flex-direction: column;
  align-items: center; gap: 2px; cursor: pointer;
  box-shadow: 0 3px 0 #b8860b, 0 4px 8px rgba(0,0,0,0.2);
  position: relative; transition: transform 0.1s;
}
.bbtn:active { transform: translateY(2px); box-shadow: 0 1px 0 #b8860b; }
.bicon { font-size: 24px; filter: drop-shadow(0 2px 2px rgba(0,0,0,0.2)); }
.blabel { font-size: 11px; font-weight: 900; color: #3a2a1a; }
.bbtn .badge {
  position: absolute; top: -6px; right: -4px;
  background: #ff3b6b; color: #fff; font-size: 10px; font-weight: 900;
  padding: 2px 6px; border-radius: 999px; border: 2px solid #fff;
  min-width: 18px; text-align: center;
}
.bbtn .badge.zero { display: none; }

/* Modal */
.modal-overlay {
  position: absolute; inset: 0; background: rgba(0,0,0,0.65);
  display: flex; align-items: center; justify-content: center;
  z-index: 50; padding: 16px;
}
.modal-box {
  background: linear-gradient(180deg, #fff8e7 0%, #ffe0a0 100%);
  border: 4px solid #d4a017; border-radius: 20px;
  width: 100%; max-width: 420px; max-height: 85vh;
  display: flex; flex-direction: column;
  box-shadow: 0 10px 40px rgba(0,0,0,0.5);
}
.modal-header {
  background: linear-gradient(180deg, #ffd166 0%, #ffb840 100%);
  border-radius: 16px 16px 0 0; padding: 12px 16px;
  display: flex; justify-content: space-between; align-items: center;
}
.modal-header h3 { font-family: 'Fredoka', sans-serif; color: #3a2a1a; font-size: 18px; }
.modal-close {
  background: rgba(255,255,255,0.7); border: none;
  width: 28px; height: 28px; border-radius: 50%;
  font-size: 14px; font-weight: 900; cursor: pointer; color: #3a2a1a;
}
.modal-body { padding: 14px; overflow-y: auto; }
.modal-body h4 { color: #3a2a1a; font-size: 14px; margin: 10px 0 6px; font-weight: 900; }

/* Toast */
.toast {
  position: absolute; bottom: 100px; left: 50%; transform: translateX(-50%);
  background: rgba(0,0,0,0.88); color: #fff; padding: 10px 20px;
  border-radius: 999px; font-size: 14px; font-weight: 800;
  z-index: 60; pointer-events: none; opacity: 0; transition: opacity 0.25s;
  white-space: nowrap; max-width: 90%; text-align: center;
}
.toast.show { opacity: 1; }

/* Items */
.item-row {
  display: flex; justify-content: space-between; align-items: center;
  background: #fff; border: 2px solid #e0c080; border-radius: 12px;
  padding: 8px 12px; margin-bottom: 8px;
}
.item-left { display: flex; align-items: center; gap: 10px; }
.item-emoji { font-size: 26px; }
.item-info { display: flex; flex-direction: column; }
.item-name { font-size: 13px; font-weight: 900; color: #3a2a1a; }
.item-sub { font-size: 11px; font-weight: 700; color: #8a6a2a; }
.item-btn {
  background: linear-gradient(180deg, #7ed957 0%, #5ab840 100%);
  color: #fff; border: none; padding: 8px 14px;
  font-size: 12px; font-weight: 900; border-radius: 10px;
  cursor: pointer; box-shadow: 0 3px 0 #3a8a2a;
}
.item-btn:active { transform: translateY(2px); box-shadow: 0 1px 0 #3a8a2a; }
.item-btn:disabled { background: #aaa; box-shadow: 0 3px 0 #777; cursor: not-allowed; opacity: 0.7; }
.item-btn.red { background: linear-gradient(180deg, #ff6b8a, #d4467e); box-shadow: 0 3px 0 #a03060; }

/* Responsive */
@media (max-width: 600px) {
  .cell { width: 72px; height: 72px; }
  .hud-pill { padding: 4px 8px; }
  .hud-value { font-size: 13px; }
  .xp-bar { width: 100px; }
}
@media (max-width: 400px) {
  .cell { width: 58px; height: 58px; }
}
