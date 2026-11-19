const Schedule = require('../models/Schedule');

/**
 * Service to detect scheduling collisions for volunteers across opportunities
 */
class ConflictDetectionService {
  /**
   * Helper to convert "HH:mm" time string into total minutes from midnight
   */
  timeToMinutes(timeStr) {
    if (!timeStr) return 0;
    const parts = timeStr.split(':');
    const hours = parseInt(parts[0], 10) || 0;
    const minutes = parseInt(parts[1], 10) || 0;
    return hours * 60 + minutes;
  }

  /**
   * Checks if two time windows overlap on the same date
   */
  isOverlapping(startA, endA, startB, endB) {
    const aStart = this.timeToMinutes(startA);
    const aEnd = this.timeToMinutes(endA);
    const bStart = this.timeToMinutes(startB);
    const bEnd = this.timeToMinutes(endB);

    return Math.max(aStart, bStart) < Math.min(aEnd, bEnd);
  }

  /**
   * Check if a volunteer has an existing schedule overlapping with requested date and time
   * @param {string} volunteerId 
   * @param {Date|string} date 
   * @param {string} startTime "HH:mm"
   * @param {string} endTime "HH:mm"
   * @param {string} excludeScheduleId (optional, for editing)
   */
  async checkConflict(volunteerId, date, startTime, endTime, excludeScheduleId = null) {
    const targetDate = new Date(date);
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    const query = {
      volunteer: volunteerId,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ['scheduled', 'confirmed'] },
    };

    if (excludeScheduleId) {
      query._id = { $ne: excludeScheduleId };
    }

    const existingSchedules = await Schedule.find(query).populate('opportunity', 'title organization');

    for (const existing of existingSchedules) {
      if (this.isOverlapping(startTime, endTime, existing.startTime, existing.endTime)) {
        return {
          hasConflict: true,
          conflictingSchedule: existing,
          reason: `Schedule conflict detected with existing commitment '${existing.title}' (${existing.startTime} - ${existing.endTime}) for opportunity '${existing.opportunity?.title || 'Another Campaign'}'.`,
        };
      }
    }

    return {
      hasConflict: false,
      reason: null,
    };
  }
}

module.exports = new ConflictDetectionService();
