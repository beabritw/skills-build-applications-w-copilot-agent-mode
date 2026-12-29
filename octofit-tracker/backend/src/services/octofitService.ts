import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(_input: unknown) {
  const input = typeof _input === 'object' && _input !== null
    ? _input as { userId?: unknown; teamId?: unknown; type?: unknown; minutes?: unknown }
    : {};

  const { userId, teamId, type, minutes } = input;
  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || typeof type !== 'string'
    || type.trim() === ''
    || typeof minutes !== 'number'
    || !Number.isFinite(minutes)
    || minutes < 1
  ) {
    throw httpError(400, 'A valid userId, teamId, type, and minutes are required');
  }

  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw httpError(400, 'userId and teamId must be valid ObjectIds');
  }

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user || !team) {
    throw httpError(404, 'User or team not found');
  }

  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(_input: unknown) {
  const input = typeof _input === 'object' && _input !== null
    ? _input as { name?: unknown; mascot?: unknown; members?: unknown }
    : {};

  const { name, mascot, members } = input;
  if (typeof name !== 'string' || name.trim() === '') {
    throw httpError(400, 'Team name is required');
  }
  if (typeof mascot !== 'string' || mascot.trim() === '') {
    throw httpError(400, 'Team mascot is required');
  }

  if (members !== undefined && !Array.isArray(members)) {
    throw httpError(400, 'Team members must be an array');
  }

  const memberIds = members as unknown[] | undefined;
  if (memberIds?.some((memberId) => typeof memberId !== 'string' || !mongoose.isValidObjectId(memberId))) {
    throw httpError(400, 'Team members must contain valid ObjectIds');
  }

  const validMemberIds = (memberIds ?? []).map((memberId) => memberId as string);
  if (validMemberIds.length > 0) {
    const existingMembers = await User.find({
      _id: { $in: validMemberIds },
    }).select('_id').lean();
    if (existingMembers.length !== validMemberIds.length) {
      throw httpError(404, 'One or more team members were not found');
    }
  }

  return Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: validMemberIds,
  });
}

export async function getLeaderboard() {
  return [];
}

export async function suggestWorkouts(_userEmail: string) {
  return Workout.find().limit(1).lean();
}

export { User };
