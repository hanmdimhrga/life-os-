import { Task, Habit, DailyReview, DailyAnalysis, Suggestion } from '@/types';
import { dateUtils } from './dateUtils';

export const analyticsEngine = {
  analyzeDay(
    date: string,
    tasks: Task[],
    habits: Habit[],
    focusMinutes: number,
    limitsUsedMinutes: Record<string, number>,
    yesterdayAnalysis?: DailyAnalysis
  ): DailyAnalysis {
    const dayTasks = tasks.filter((t) => t.date === date);
    const totalTasks = dayTasks.length;
    const completedTasks = dayTasks.filter((t) => t.completed).length;

    // Filter habits that should be done today
    // For simplicity, we check if the habit was checked off on this date, or if it is a general habit
    const totalHabits = habits.length;
    const completedHabits = habits.filter((h) => h.completions[date] === true).length;

    const insights: string[] = [];
    const suggestions: Suggestion[] = [];

    // 1. GENERATE INSIGHTS ("What actually happened?")
    
    // Task Insights
    if (totalTasks > 0) {
      insights.push(`You planned ${totalTasks} task${totalTasks > 1 ? 's' : ''} and completed ${completedTasks}.`);
      if (completedTasks === totalTasks) {
        insights.push('Perfect task execution today! You finished everything.');
      } else if (completedTasks === 0) {
        insights.push('You did not complete any planned tasks today.');
      }
    } else {
      insights.push('No tasks were planned for today.');
    }

    // Habit Insights
    if (totalHabits > 0) {
      insights.push(`You completed ${completedHabits} out of ${totalHabits} habit${totalHabits > 1 ? 's' : ''}.`);
      
      // Specific habit skips
      habits.forEach((h) => {
        if (!h.completions[date]) {
          // Find if this is a high-priority habit
          insights.push(`You skipped your "${h.name}" habit today.`);
        } else {
          // Check for streaks
          if (h.currentStreak >= 3) {
            insights.push(`"${h.name}" streak is looking strong at ${h.currentStreak} days!`);
          }
        }
      });
    }

    // Focus Timer Insights
    if (focusMinutes > 0) {
      insights.push(`You logged ${focusMinutes} minutes of deep focus work.`);
      if (focusMinutes >= 90) {
        insights.push('Excellent deep work volume today. That takes high discipline.');
      }
    } else {
      insights.push('No focus sessions were logged today.');
    }

    // Distraction insights
    const highDistractionApps = Object.keys(limitsUsedMinutes).filter(
      (app) => limitsUsedMinutes[app] >= 30
    );
    if (highDistractionApps.length > 0) {
      insights.push(`High distraction app usage detected on: ${highDistractionApps.join(', ')}.`);
    }

    // 2. GENERATE SUGGESTIONS ("What should you do next?")
    let suggestionId = 1;
    const addSuggestion = (type: Suggestion['type'], text: string, subtext?: string) => {
      suggestions.push({ id: String(suggestionId++), type, text, subtext });
    };

    // Rule 1: High completion task rate -> maintain momentum
    if (totalTasks > 0 && completedTasks / totalTasks >= 0.75) {
      addSuggestion(
        'info',
        'Keep your current schedule because it is working.',
        'You have high consistency. Keep planning similar task volumes.'
      );
    }

    // Rule 2: Low completion task rate -> reduce volume or move difficult tasks to morning
    if (totalTasks > 0 && completedTasks / totalTasks < 0.5) {
      addSuggestion(
        'action',
        'Move tomorrow\'s most difficult task to the morning.',
        'Tackle your primary objective first before decision fatigue sets in.'
      );
      addSuggestion(
        'action',
        'Plan 30% fewer tasks tomorrow.',
        'Avoid overloading your plan. Build consistency on smaller lists first.'
      );
    }

    // Rule 3: Missing habits -> suggest trigger binding or smaller focus block
    const skippedHabitCount = totalHabits - completedHabits;
    if (skippedHabitCount > 0) {
      addSuggestion(
        'action',
        'Start with a 25-minute focus session for your skipped habits.',
        'Often, just starting for 5-10 minutes breaks the friction.'
      );
    }

    // Rule 4: No focus sessions -> suggest setting up a simple Pomodoro
    if (focusMinutes === 0 && totalTasks > 0) {
      addSuggestion(
        'action',
        'Use Focus Mode for your first task tomorrow.',
        'Block 25 minutes to get momentum early in the day.'
      );
    }

    // Rule 5: High distraction app usage -> advise lower limits or schedule lock
    if (highDistractionApps.length > 0) {
      addSuggestion(
        'warning',
        'Reduce your social media limit or hide distracting apps.',
        'Social media apps are hijacking your dopamine levels. Shorten your limits.'
      );
    }

    // If suggestions are empty, add a default encouraging one
    if (suggestions.length === 0) {
      addSuggestion(
        'info',
        'Your systems are active. Maintain discipline tomorrow.',
        'Stay aligned with your daily planner and keep logging habits.'
      );
    }

    return {
      date,
      tasksPlannedCount: totalTasks,
      tasksCompletedCount: completedTasks,
      habitsDoneCount: completedHabits,
      habitsTotalCount: totalHabits,
      focusMinutes,
      insightsList: insights,
      suggestionsList: suggestions,
    };
  }
};
