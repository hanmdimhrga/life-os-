export const dateUtils = {
  // Get today's date in YYYY-MM-DD local format
  getTodayString(): string {
    const d = new Date();
    return this.getDateString(d);
  },

  // Get yesterday's date in YYYY-MM-DD local format
  getYesterdayString(): string {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return this.getDateString(d);
  },

  // Format Date object to YYYY-MM-DD
  getDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // Format a YYYY-MM-DD string to a readable format, e.g. "Tuesday, Aug 11"
  formatReadableDate(dateStr: string): string {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  },

  // Format a YYYY-MM-DD string to "Aug 11, 2026"
  formatShortDate(dateStr: string): string {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  },

  // Get difference in calendar days between two YYYY-MM-DD strings
  getDaysBetween(start: string, end: string): number {
    const sDate = new Date(start + 'T00:00:00');
    const eDate = new Date(end + 'T00:00:00');
    const diffTime = eDate.getTime() - sDate.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  },

  // Check if a YYYY-MM-DD date is today, yesterday, or other
  getRelativeDayName(dateStr: string): string {
    const today = this.getTodayString();
    const yesterday = this.getYesterdayString();
    
    if (dateStr === today) return 'Today';
    if (dateStr === yesterday) return 'Yesterday';
    return this.formatReadableDate(dateStr);
  }
};
