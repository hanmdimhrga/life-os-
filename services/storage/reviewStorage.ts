import { storageHelper } from './asyncStorage';
import { DailyReview, DistractionLimit } from '@/types';

const REVIEWS_KEY_PREFIX = 'lifeos_reviews_';
const DISTRACTIONS_KEY_PREFIX = 'lifeos_distractions_';

export const reviewStorage = {
  // Save or update a daily review
  async saveReview(userId: string, review: DailyReview): Promise<boolean> {
    const reviews = await this.getReviews(userId);
    const index = reviews.findIndex((r) => r.id === review.id);
    if (index !== -1) {
      reviews[index] = review;
    } else {
      reviews.push(review);
    }
    return storageHelper.setItem<DailyReview[]>(`${REVIEWS_KEY_PREFIX}${userId}`, reviews);
  },

  // Get a single daily review by ID (e.g. YYYY-MM-DD)
  async getReview(userId: string, date: string): Promise<DailyReview | null> {
    const reviews = await this.getReviews(userId);
    return reviews.find((r) => r.id === date) || null;
  },

  // Get all reviews for a user
  async getReviews(userId: string): Promise<DailyReview[]> {
    const reviews = await storageHelper.getItem<DailyReview[]>(`${REVIEWS_KEY_PREFIX}${userId}`);
    return reviews || [];
  },

  // DISTRACTION LIMITS STORAGE METHODS
  async getDistractionLimits(userId: string): Promise<DistractionLimit[]> {
    const limits = await storageHelper.getItem<DistractionLimit[]>(`${DISTRACTIONS_KEY_PREFIX}${userId}`);
    
    // Initialise default list if empty
    if (!limits || limits.length === 0) {
      const defaults: DistractionLimit[] = [
        { id: '1', appName: 'TikTok', limitMinutes: 30, usedMinutesToday: 0, lastUpdated: new Date().toISOString() },
        { id: '2', appName: 'Instagram', limitMinutes: 30, usedMinutesToday: 0, lastUpdated: new Date().toISOString() },
        { id: '3', appName: 'Facebook', limitMinutes: 30, usedMinutesToday: 0, lastUpdated: new Date().toISOString() },
        { id: '4', appName: 'Snapchat', limitMinutes: 30, usedMinutesToday: 0, lastUpdated: new Date().toISOString() },
        { id: '5', appName: 'X (Twitter)', limitMinutes: 30, usedMinutesToday: 0, lastUpdated: new Date().toISOString() },
        { id: '6', appName: 'YouTube', limitMinutes: 30, usedMinutesToday: 0, lastUpdated: new Date().toISOString() },
      ];
      await this.saveDistractionLimits(userId, defaults);
      return defaults;
    }

    // Reset usage counter if it's a new day
    const todayStr = new Date().toISOString().split('T')[0];
    let needsUpdate = false;
    const updated = limits.map((lim) => {
      const lastUpdateStr = lim.lastUpdated.split('T')[0];
      if (lastUpdateStr !== todayStr) {
        needsUpdate = true;
        return {
          ...lim,
          usedMinutesToday: 0,
          lastUpdated: new Date().toISOString(),
        };
      }
      return lim;
    });

    if (needsUpdate) {
      await this.saveDistractionLimits(userId, updated);
      return updated;
    }

    return limits;
  },

  async saveDistractionLimits(userId: string, limits: DistractionLimit[]): Promise<boolean> {
    return storageHelper.setItem<DistractionLimit[]>(`${DISTRACTIONS_KEY_PREFIX}${userId}`, limits);
  },

  async updateDistractionLimit(userId: string, updatedLimit: DistractionLimit): Promise<DistractionLimit[]> {
    const limits = await this.getDistractionLimits(userId);
    const index = limits.findIndex((l) => l.id === updatedLimit.id);
    if (index !== -1) {
      limits[index] = { ...updatedLimit, lastUpdated: new Date().toISOString() };
      await this.saveDistractionLimits(userId, limits);
    }
    return limits;
  }
};
