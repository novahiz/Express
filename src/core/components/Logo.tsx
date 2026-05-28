import React from 'react';
import { View, ViewStyle, useColorScheme } from 'react-native';
import { SvgXml } from 'react-native-svg';

const logoLight = `
<svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="badgeLight" x1="34" y1="30" x2="168" y2="170" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#FB923C" />
      <stop offset="0.55" stop-color="#EA580C" />
      <stop offset="1" stop-color="#C2410C" />
    </linearGradient>
    <linearGradient id="haloLight" x1="20" y1="20" x2="180" y2="180" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#FFEDD5" />
      <stop offset="1" stop-color="#FED7AA" />
    </linearGradient>
  </defs>
  <circle cx="100" cy="100" r="82" fill="url(#haloLight)" />
  <rect x="38" y="38" width="124" height="124" rx="38" fill="url(#badgeLight)" />
  <path d="M66 111H102L90 138H124L100 166" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
  <rect x="74" y="74" width="58" height="16" rx="8" fill="#FFFFFF" fill-opacity="0.24" />
  <rect x="82" y="98" width="38" height="12" rx="6" fill="#FFFFFF" fill-opacity="0.18" />
  <circle cx="145" cy="62" r="11" fill="#FFFFFF" fill-opacity="0.92" />
</svg>
`;

const logoDark = `
<svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="badgeDark" x1="34" y1="28" x2="170" y2="172" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#FDBA74" />
      <stop offset="0.5" stop-color="#F97316" />
      <stop offset="1" stop-color="#C2410C" />
    </linearGradient>
    <linearGradient id="haloDark" x1="18" y1="18" x2="182" y2="182" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#1F2937" />
      <stop offset="1" stop-color="#0F172A" />
    </linearGradient>
  </defs>
  <circle cx="100" cy="100" r="82" fill="url(#haloDark)" />
  <circle cx="100" cy="100" r="76" stroke="#FDBA74" stroke-opacity="0.18" stroke-width="2" />
  <rect x="38" y="38" width="124" height="124" rx="38" fill="url(#badgeDark)" />
  <path d="M66 111H102L90 138H124L100 166" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
  <rect x="74" y="74" width="58" height="16" rx="8" fill="#FFFFFF" fill-opacity="0.24" />
  <rect x="82" y="98" width="38" height="12" rx="6" fill="#FFFFFF" fill-opacity="0.18" />
  <circle cx="145" cy="62" r="11" fill="#FFFFFF" fill-opacity="0.92" />
</svg>
`;

interface LogoProps {
  size?: number;
  style?: ViewStyle;
  forceDark?: boolean;
}

export default function Logo({ size = 120, style, forceDark = false }: LogoProps) {
  const colorScheme = useColorScheme();
  const xml = forceDark || colorScheme === 'dark' ? logoDark : logoLight;

  return (
    <View style={[{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }, style]}>
      <SvgXml xml={xml} width={size} height={size} />
    </View>
  );
}
