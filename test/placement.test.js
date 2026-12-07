import { test } from "node:test";
import assert from "node:assert/strict";

import { taskbarBand, yOffTaskbar, bottomBarHeight, DEFAULT_BAND_DIP } from "../app/placement.js";

// 이 PC의 주 모니터(125%): DIP 2048x1152, 자동 숨김이라 작업 영역 = 모니터.
const AUTO_HIDE = {
  bounds: { x: 0, y: 0, width: 2048, height: 1152 },
  workArea: { x: 0, y: 0, width: 2048, height: 1152 },
};
const WIDGET = { width: 425, height: 39 };   // 배율 0.85

test("띠 위에 놓은 위젯은 띠 바로 위로 붙는다 (예전 저장값 y=1104)", () => {
  const y = yOffTaskbar({ x: 16, y: 1104, ...WIDGET }, AUTO_HIDE, 48);
  assert.equal(y, 1152 - 48 - 39);
});

test("띠에 걸치지 않은 자리는 그대로 둔다 — 화면 어디든 둘 수 있다", () => {
  for (const y of [0, 300, 1152 - 48 - 39]) {
    assert.equal(yOffTaskbar({ x: 500, y, ...WIDGET }, AUTO_HIDE, 48), y);
  }
});

test("모니터 위쪽 밖으로는 올리지 않는다", () => {
  const tiny = { bounds: { x: 0, y: -287, width: 1646, height: 60 }, workArea: { x: 0, y: -287, width: 1646, height: 60 } };
  assert.equal(yOffTaskbar({ x: 0, y: -280, ...WIDGET }, tiny, 48), -287);
});

test("띠 높이: 작업 영역이 줄어 있으면 그 차이, 자동 숨김이면 잰 값, 없으면 기본값", () => {
  const pinned = { ...AUTO_HIDE, workArea: { x: 0, y: 0, width: 2048, height: 1104 } };
  assert.equal(taskbarBand(pinned, 30), 48);
  assert.equal(taskbarBand(AUTO_HIDE, 40), 40);
  assert.equal(taskbarBand(AUTO_HIDE, undefined), DEFAULT_BAND_DIP);
});

test("작업표시줄 높이는 그 모니터 아래쪽 가로 막대만 센다", () => {
  const bars = [
    { x: 0, y: 1104, width: 2048, height: 48 },        // 이 모니터 아래
    { x: -2304, y: 700, width: 1646, height: 42 },     // 다른 모니터
    { x: 0, y: 0, width: 2048, height: 40 },           // 위쪽 작업표시줄
    { x: 2000, y: 0, width: 48, height: 1152 },        // 세로
  ];
  assert.equal(bottomBarHeight(bars, AUTO_HIDE), 48);
  assert.equal(bottomBarHeight([], AUTO_HIDE), null);
});
