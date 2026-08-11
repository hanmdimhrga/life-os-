import * as Crypto from 'expo-crypto';

export const idGenerator = {
  uuid(): string {
    try {
      return Crypto.randomUUID();
    } catch (e) {
      // Fallback in case randomUUID isn't available in some environments
      return Math.random().toString(36).substring(2, 15) + 
             Math.random().toString(36).substring(2, 15);
    }
  }
};
