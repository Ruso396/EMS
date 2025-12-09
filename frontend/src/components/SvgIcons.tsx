// src/components/SvgIcons.tsx
import React from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { View } from 'react-native';

export const IconMail: React.FC<{size?: number; color?: string}> = ({ size = 18, color = '#8A8A8A' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 6.5h18v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-11z" stroke={color} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round"/>
    <Path d="M21 6.5l-9 6-9-6" stroke={color} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>
);

export const IconLock: React.FC<{size?: number; color?: string}> = ({ size = 18, color = '#8A8A8A' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M17 10V8a5 5 0 0 0-10 0v2" stroke={color} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round"/>
    <Rect x="3" y="10" width="18" height="11" rx="2" stroke={color} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>
);

export const IconEye: React.FC<{size?: number; color?: string}> = ({ size = 18, color = '#8A8A8A' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" stroke={color} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round"/>
    <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>
);
