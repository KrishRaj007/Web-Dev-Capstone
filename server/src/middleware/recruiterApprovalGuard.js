import RecruiterProfile from '../models/RecruiterProfile.js';
import { ForbiddenError } from '../errors.js';

export async function requireApprovedRecruiter(req, res, next) {
  try {
    const profile = await RecruiterProfile.findOne({ userId: req.user.id });
    if (!profile) {
      throw new ForbiddenError('Recruiter profile not found');
    }

    if (profile.approvalStatus !== 'Approved') {
      throw new ForbiddenError(
        `Your recruiter account is currently ${profile.approvalStatus.toLowerCase()}. Only approved recruiters can post or manage placement drives.`
      );
    }

    req.recruiterProfile = profile;
    next();
  } catch (err) {
    next(err);
  }
}
