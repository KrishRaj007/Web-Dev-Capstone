/**
 * Evaluates student eligibility for a placement drive in strict sequential order.
 * Returns on the FIRST failed check to guarantee consistent priority and clear messaging.
 *
 * Check sequence:
 *  1. Drive open & before deadline
 *  2. College debarment
 *  3. Placed lock (Criteria drives only)
 *  4. Company criteria (CGPA, Backlogs, Allowed Branches)
 *
 * @param {Object} studentProfile - StudentProfile document or object
 * @param {Object} drive - Drive document or object
 * @param {Date} [now=new Date()] - Evaluation timestamp
 * @returns {{ eligible: boolean, reason?: string }}
 */
export function evaluateEligibility(studentProfile, drive, now = new Date()) {
  const currentTime = new Date(now);

  // Check 1: Drive status & deadline
  if (drive.status !== 'Open') {
    return {
      eligible: false,
      reason: `Placement drive is not currently open for applications (current status: ${drive.status})`,
    };
  }

  if (currentTime >= new Date(drive.deadline)) {
    return {
      eligible: false,
      reason: 'Application deadline has passed',
    };
  }

  // Check 2: College debarment
  if (studentProfile.isDebarred) {
    return {
      eligible: false,
      reason: `You have been debarred from placement participation: ${studentProfile.debarReason || 'Institutional disciplinary hold'}`,
    };
  }

  // Check 3: Placed lock (Criteria drives only)
  if (drive.driveType === 'Criteria' && studentProfile.placementStatus === 'Placed') {
    return {
      eligible: false,
      reason: 'Placed students are not permitted to apply for Criteria drives under the single-offer policy',
    };
  }

  // Check 4: Company criteria
  if (studentProfile.cgpa < drive.minCgpa) {
    return {
      eligible: false,
      reason: `CGPA requirement not met (minimum required: ${drive.minCgpa}, your CGPA: ${studentProfile.cgpa})`,
    };
  }

  if (studentProfile.backlogs > drive.maxBacklogs) {
    return {
      eligible: false,
      reason: `Maximum backlogs threshold exceeded (maximum allowed: ${drive.maxBacklogs}, your active backlogs: ${studentProfile.backlogs})`,
    };
  }

  if (Array.isArray(drive.allowedBranches) && !drive.allowedBranches.includes(studentProfile.branch)) {
    return {
      eligible: false,
      reason: `Your branch (${studentProfile.branch}) is not eligible for this drive. Allowed branches: ${drive.allowedBranches.join(', ')}`,
    };
  }

  return { eligible: true };
}
