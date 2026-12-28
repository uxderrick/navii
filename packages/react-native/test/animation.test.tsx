import * as React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { avatarMotionDelays } from '@usenavii/core/parts';
import { Navii, NaviiGroup } from '../src/index.js';
import { getMotion, motionPhase, motionProps } from '../src/motion.js';

const frames = new Set<(frame: { timeSinceFirstFrame: number }) => void>();
const listeners = new Set<(enabled: boolean) => void>();
let reduced = false;

vi.mock('react-native', () => ({
  View: 'View',
  Platform: { OS: 'ios' },
  AccessibilityInfo: {
    isReduceMotionEnabled: async () => reduced,
    addEventListener(event: string, listener: (enabled: boolean) => void) {
      expect(event).toBe('reduceMotionChanged');
      listeners.add(listener);
      return { remove: () => listeners.delete(listener) };
    },
  },
}));

vi.mock('@mhaadi/svg/react-native', () => ({ SVG: 'StaticSvg' }));

// Supply the body group from the generated markup to the real tree middleware.
vi.mock('react-native-svg', () => ({
  G: 'MotionGroup',
  parse(src: string, prepare: (root: unknown) => unknown) {
    if (!src.includes('<g class="body">')) throw new Error('Missing animated body');
    const body = { tag: 'g', Tag: 'Body', props: { class: 'body' }, children: [] };
    prepare({ tag: 'svg', props: {}, children: [body] });
    return React.createElement(body.Tag);
  },
  SvgAst: ({ ast }: { ast: React.ReactElement }) => ast,
}));

vi.mock('react-native-reanimated', () => ({
  default: { createAnimatedComponent: (tag: string) => tag },
  Easing: { bezierFn: () => (value: number) => value },
  useReducedMotion: () => reduced,
  useSharedValue: (value: number) => React.useRef({ value }).current,
  useDerivedValue: (read: () => number) => ({ get value() { return read(); } }),
  useAnimatedProps: (read: () => unknown) => read,
  useFrameCallback(callback: (frame: { timeSinceFirstFrame: number }) => void) {
    React.useEffect(() => {
      frames.add(callback);
      return () => { frames.delete(callback); };
    }, [callback]);
  },
}));

let renderer: TestRenderer.ReactTestRenderer;
async function mount(element: React.ReactElement) {
  await act(async () => { renderer = TestRenderer.create(element); });
  return renderer.root;
}

afterEach(() => {
  if (renderer) act(() => renderer.unmount());
  reduced = false;
  expect(frames.size).toBe(0);
  expect(listeners.size).toBe(0);
});

describe('native idle animation', () => {
  it('floats after the seeded delay, rests and resumes without reloading', async () => {
    const load = vi.fn();
    const root = await mount(<Navii seed="alice" job="teacher" animated onSvgLoad={load} />);
    const pose = root.findByType('MotionGroup').props.animatedProps;
    const tick = (ms: number) => frames.forEach(frame => frame({ timeSinceFirstFrame: ms }));
    const delay = Number(avatarMotionDelays('alice').body) * 1000;
    const identity = [1, 0, 0, 1, 0, 0];
    expect(frames.size).toBe(1);
    tick(delay - 1);
    expect(pose().matrix).toEqual(identity);
    tick(delay + 1700);
    expect(pose().matrix[0]).toBeCloseTo(0.985);
    act(() => listeners.forEach(listener => listener(true)));
    expect(frames.size).toBe(0);
    expect(pose().matrix).toEqual(identity);
    act(() => listeners.forEach(listener => listener(false)));
    expect(frames.size).toBe(1);
    tick(delay + 1700);
    expect(pose().matrix[0]).toBeCloseTo(0.985);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('starts at rest when reduced motion is already enabled', async () => {
    reduced = true;
    const root = await mount(<Navii seed="bob" animated />);
    expect(root.findAllByType('MotionGroup')).toHaveLength(1);
    expect(frames.size).toBe(0);
  });

  it('runs one clock per visible member and keeps the overflow counter static', async () => {
    const seeds = ['a', 'b', 'c', 'd'];
    const root = await mount(<NaviiGroup seeds={seeds} max={3} animated />);
    expect(frames.size).toBe(2);
    expect(root.findByType('StaticSvg').props.src).toContain('+2');
    act(() => renderer.update(<NaviiGroup seeds={seeds} max={3} />));
    expect(root.findAllByType('StaticSvg')).toHaveLength(3);
    expect(frames.size).toBe(0);
    expect(listeners.size).toBe(0);
  });
});

it('holds eye poses, blinks and repeats the cycle', () => {
  const eyes = getMotion('eyes', '0');
  const phase = (t: number) => motionPhase(t * eyes.duration, eyes, eyes.frames);
  expect(phase(0.1)).toBe(phase(0.7));
  expect(motionProps(phase(0.88), eyes.frames, 50, 52, 1).matrix[3]).toBeCloseTo(0.06);
  expect(phase(1.1)).toBe(phase(0.1));
});
