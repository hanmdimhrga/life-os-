import { storageHelper } from './asyncStorage';
import { UserSettings } from '@/types';

const SETTINGS_KEY_PREFIX = 'lifeos_settings_';

export const settingsStorage = {
  async getSettings(userId: string): Promise<UserSettings | null> {
    return storageHelper.getItem<UserSettings>(`${SETTINGS_KEY_PREFIX}${userId}`);
  },

  async saveSettings(userId: string, settings: UserSettings): Promise<boolean> {
    return storageHelper.setItem<UserSettings>(`${SETTINGS_KEY_PREFIX}${userId}`, settings);
  },

  async deleteSettings(userId: string): Promise<boolean> {
    return storageHelper.removeItem(`${SETTINGS_KEY_PREFIX}${userId}`);
  }
};
