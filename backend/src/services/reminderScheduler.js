/**
 * Server-Side Reminder Scheduler Service
 * 
 * Periodically checks for due reminders and generates execution logs.
 */

const { query, queryOne, execute } = require('../database/db');

class ReminderScheduler {
  constructor() {
    this.timer = null;
    this.intervalMs = 30000; // Check every 30 seconds
  }

  start() {
    if (this.timer) return;
    console.log('[ReminderScheduler] Background reminder scheduler started.');
    this.checkReminders();
    this.timer = setInterval(() => this.checkReminders(), this.intervalMs);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  checkReminders() {
    try {
      const now = new Date();
      // Format current HH:MM in 24h format
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const currentTimeStr = `${hours}:${minutes}`;
      const currentDateStr = now.toISOString().split('T')[0];
      const currentDayOfWeek = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][now.getDay()];

      // Find active reminders matching current time
      const activeReminders = query(
        `SELECT r.*, u.preferred_language, p.name as profile_name 
         FROM reminders r
         JOIN users u ON r.user_id = u.id
         JOIN family_profiles p ON r.profile_id = p.id
         WHERE r.is_active = 1
           AND r.reminder_time = ?
           AND r.start_date <= ?
           AND (r.end_date IS NULL OR r.end_date >= ?)`,
        [currentTimeStr, currentDateStr, currentDateStr]
      );

      for (const reminder of activeReminders) {
        // Check days of week
        if (reminder.days_of_week !== 'all' && !reminder.days_of_week.includes(currentDayOfWeek)) {
          continue;
        }

        // Check if already logged today at this time
        const existingLog = queryOne(
          `SELECT id FROM reminder_logs 
           WHERE reminder_id = ? 
             AND date(triggered_at) = date('now')
             AND time(triggered_at) LIKE ?`,
          [reminder.id, `${currentTimeStr}%`]
        );

        if (!existingLog) {
          execute(
            `INSERT INTO reminder_logs (reminder_id, user_id, status)
             VALUES (?, ?, 'pending')`,
            [reminder.id, reminder.user_id]
          );

          execute(
            `UPDATE reminders 
             SET last_triggered_at = CURRENT_TIMESTAMP 
             WHERE id = ?`,
            [reminder.id]
          );

          console.log(`[ReminderScheduler] Triggered reminder #${reminder.id}: "${reminder.title}" for user #${reminder.user_id}`);
        }
      }
    } catch (err) {
      console.error('[ReminderScheduler] Error running scheduler check:', err.message);
    }
  }

  // Get active pending notifications for a user
  static getPendingReminders(userId) {
    return query(
      `SELECT rl.id as log_id, rl.triggered_at, rl.status,
              r.id as reminder_id, r.title, r.medicine_name, r.dosage, r.reminder_time,
              r.spoken_reminder_text, r.frequency, p.name as profile_name, p.id as profile_id
       FROM reminder_logs rl
       JOIN reminders r ON rl.reminder_id = r.id
       JOIN family_profiles p ON r.profile_id = p.id
       WHERE rl.user_id = ? 
         AND rl.status = 'pending'
         AND rl.triggered_at >= datetime('now', '-2 hours')
       ORDER BY rl.triggered_at DESC`,
      [userId]
    );
  }
}

const schedulerInstance = new ReminderScheduler();

module.exports = {
  schedulerInstance,
  ReminderScheduler
};
