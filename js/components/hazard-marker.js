import { el } from '../utils.js';

const hazardIcons = {
  sprinkler: '\uD83D\uDCA6',
  root: '\uD83C\uDF33',
  hole: '\uD83D\uDD73\uFE0F',
  wire: '\u26A1',
  pet: '\uD83D\uDC36',
  slope: '\u26A0\uFE0F',
  object: '\uD83E\uDEA8',
  default: '\u26A0\uFE0F'
};

export function renderHazardPin(marker) {
  const icon = hazardIcons[marker.type] || hazardIcons.default;
  const pin = el('div', {
    className: 'hazard-pin',
    style: { left: `${marker.x}%`, top: `${marker.y}%` },
    title: marker.label
  },
    el('span', {}, icon),
    el('div', { className: 'hazard-pin__tooltip' }, marker.label)
  );
  return pin;
}

export function getHazardIcon(type) {
  return hazardIcons[type] || hazardIcons.default;
}
