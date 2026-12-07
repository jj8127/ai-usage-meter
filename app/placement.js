/**
 * 위젯을 둘 수 있는 자리.
 *
 * 규칙(2026-12 사용자 결정): 드래그로 화면 어디에나 둘 수 있다. 단 **작업표시줄 띠**
 * (화면 맨 아래, 작업표시줄 높이만큼)에는 둘 수 없다. 거기에 놓으면 띠 바로 위로
 * 한 번 붙이고, 그 자리를 저장한다. 그 뒤로는 작업표시줄이 오르내려도 움직이지 않는다.
 *
 * 왜 띠를 막는가: 시작 메뉴가 열려 있는 동안 Windows는 작업표시줄을 모든 앱보다 위
 * 층에 올린다. 앱은 그 층에 못 들어간다. 그래서 띠 위에 두면 가려지거나(0.1.3 이전),
 * 그동안만 비켰다 돌아오며 자리가 흔들린다(0.1.3). 띠를 비워 두면 둘 다 없다.
 *
 * electron에 기대지 않는 순수 함수만 둔다. 테스트에서 바로 부른다.
 */

/** 작업표시줄 높이를 아직 모를 때 쓰는 값(DIP). Windows 11 기본 높이다. */
export const DEFAULT_BAND_DIP = 48;

/**
 * 이 모니터 아래쪽 작업표시줄 띠의 높이(DIP).
 *
 * 1. 작업 영역이 아래에서 줄어 있으면(자동 숨김이 아님) 그 차이가 띠다.
 * 2. 자동 숨김이면 작업 영역이 모니터와 같아 알 수 없다. 감시가 본 작업표시줄 높이를 쓴다.
 * 3. 그것도 없으면 기본 높이.
 *
 * @param {{bounds: Rect, workArea: Rect}} display
 * @param {number | null | undefined} seen 이 모니터에서 본 작업표시줄 높이
 */
export function taskbarBand(display, seen) {
  const bottom = display.bounds.y + display.bounds.height;
  const workBottom = display.workArea.y + display.workArea.height;
  if (bottom - workBottom > 0) return bottom - workBottom;
  if (Number.isFinite(seen) && seen > 0) return seen;
  return DEFAULT_BAND_DIP;
}

/**
 * 띠에 걸치면 띠 바로 위로 올린 y를, 아니면 그대로 y를 돌려준다.
 * 위로만 옮기고 모니터 위쪽 밖으로는 내보내지 않는다.
 *
 * @param {Rect} rect 위젯 사각형
 * @param {{bounds: Rect}} display 위젯이 있는 모니터
 * @param {number} band taskbarBand()의 값
 */
export function yOffTaskbar(rect, display, band) {
  const limit = display.bounds.y + display.bounds.height - band;   // 띠의 위쪽 끝
  if (rect.y + rect.height <= limit) return rect.y;
  return Math.max(display.bounds.y, Math.round(limit - rect.height));
}

/**
 * 감시가 본 작업표시줄 사각형(DIP)들 중, 모니터 **아래쪽**에 붙은 가로 막대의 높이.
 * 세로·위쪽 작업표시줄은 이 규칙과 상관없다.
 *
 * @param {Rect[]} bars
 * @param {{bounds: Rect}} display
 * @returns {number | null}
 */
export function bottomBarHeight(bars, display) {
  const { x, y, width, height } = display.bounds;
  let best = null;
  for (const bar of bars) {
    if (bar.width < bar.height) continue;                              // 세로
    const cx = bar.x + bar.width / 2;
    if (cx < x || cx >= x + width) continue;                           // 다른 모니터
    if (bar.y + bar.height / 2 < y + height / 2) continue;             // 위쪽
    best = Math.max(best ?? 0, Math.round(bar.height));
  }
  return best;
}

/** @typedef {{x: number, y: number, width: number, height: number}} Rect */
