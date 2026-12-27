import { Photo } from '../apps/photo.tsx';
/** The example presenter with marks around the face. Both fill the height of the frame, so the marks stay on the face in every shape. */
export function PhotoScene() {
  return <><Photo of="presenter" /><svg className="mk-marks" viewBox="0 0 420 600" aria-hidden="true">
    <path d="M96 92V70a14 14 0 0 1 14-14h22M288 56h22a14 14 0 0 1 14 14v22M324 314v22a14 14 0 0 1-14 14h-22M132 350h-22a14 14 0 0 1-14-14v-22" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></svg></>;
}
/** The small drawing in an empty list, only where a face would go. */
export function EmptyArt() {
  return <svg width="55" height="55" viewBox="0 0 55 55" aria-hidden="true">
    <defs><linearGradient id="av-none" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#dff6ff" /><stop offset="1" stopColor="#9fdcf7" /></linearGradient><linearGradient id="av-none-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6f9bf5" /><stop offset="1" stopColor="#8fc1fb" /></linearGradient><clipPath id="av-none-in"><rect width="55" height="55" rx="6" /></clipPath></defs>
    <g clipPath="url(#av-none-in)"><rect width="55" height="55" fill="url(#av-none)" /><circle cx="45" cy="10" r="13" fill="#fff" opacity=".45" /><path d="M7 60c0-16 8-23 20.5-23S48 44 48 60z" fill="url(#av-none-body)" /><ellipse cx="27.5" cy="24" rx="9.5" ry="11.5" fill="#f5fbff" /></g>
  </svg>;
}
