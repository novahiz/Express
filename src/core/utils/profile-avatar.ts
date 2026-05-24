import { supabase } from '../lib/supabase';
import { UserRole } from '../types/database';

export type ProfileGender = 'M' | 'F' | 'O' | 'P' | undefined | null;

const AVATAR_BUCKET = 'avatars';

const roleLabels: Record<UserRole, string> = {
  client: 'Client',
  enterprise: 'Entreprise',
  agent: 'Livreur',
  driver: 'Livreur',
  livreur: 'Livreur',
  manager: 'Manager',
  admin: 'Admin',
};

const genderLabels: Record<Exclude<ProfileGender, undefined | null>, string> = {
  M: 'Homme',
  F: 'Femme',
  O: 'Neutre',
  P: 'Prive',
};

const genderStyle: Record<string, string> = {
  M: 'adventurer',
  F: 'adventurer',
  O: 'personas',
  P: 'initials',
};

const backgroundByRole: Record<UserRole, string> = {
  client: 'f97316',
  enterprise: '1d4ed8',
  agent: '16a34a',
  driver: '16a34a',
  livreur: '16a34a',
  manager: '7c3aed',
  admin: 'dc2626',
};

const getAvatarSeed = (role: UserRole, gender: ProfileGender, variant = 1) => {
  const roleLabel = roleLabels[role] || 'Utilisateur';
  const genderLabel = gender ? genderLabels[gender] : 'Neutre';
  return `${roleLabel}-${genderLabel}-${variant}`;
};

export const getDefaultAvatarUrl = (
  role: UserRole = 'client',
  gender?: ProfileGender,
  name?: string,
) => {
  void role;
  void gender;
  void name;
  return '';
};

export const getDefaultAvatarOptions = (
  role: UserRole = 'client',
  gender?: ProfileGender,
) => {
  void role;
  void gender;
  return [];
};

const getFileExtension = (uri: string) => {
  const cleanUri = uri.split('?')[0];
  const match = cleanUri.match(/\.([a-zA-Z0-9]+)$/);
  const extension = match?.[1]?.toLowerCase();

  if (extension && ['jpg', 'jpeg', 'png', 'webp', 'heic'].includes(extension)) {
    return extension === 'jpg' ? 'jpeg' : extension;
  }

  return 'jpeg';
};

const getMimeType = (extension: string) => {
  if (extension === 'png') return 'image/png';
  if (extension === 'webp') return 'image/webp';
  if (extension === 'heic') return 'image/heic';
  return 'image/jpeg';
};

export const uploadProfilePhoto = async (userId: string, uri: string) => {
  const extension = getFileExtension(uri);
  const mimeType = getMimeType(extension);
  const response = await fetch(uri);

  if (!response.ok) {
    throw new Error('Impossible de lire la photo selectionnee.');
  }

  const blob = await response.blob();
  const filePath = `${userId}/${Date.now()}.${extension}`;
  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(filePath, blob, {
      contentType: mimeType,
      cacheControl: '3600',
      upsert: true,
    });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
};

export const saveProfileAvatarUrl = async (userId: string, avatarUrl: string) => {
  const { error } = await supabase
    .from('profiles')
    .update({ avatar_url: avatarUrl })
    .eq('id', userId);

  if (error) {
    throw error;
  }
};
