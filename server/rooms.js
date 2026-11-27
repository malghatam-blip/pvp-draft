'use strict';

const crypto = require('crypto');

const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const ONLINE_MS = 15 * 1000;

const rooms = new Map();
const streamIndex = new Map();

function newCode() {
  let code;
  do {
    code = Array.from({ length: 5 }, () => ALPHA[crypto.randomInt(ALPHA.length)]).join('');
  } while (rooms.has(code));
  return code;
}

function newStreamId() {
  return crypto.randomBytes(12).toString('hex');
}

function cleanName(value) {
  return String(value || '').replace(/[<>]/g, '').trim().slice(0, 16) || 'Player';
}

function cleanCode(value) {
  return String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
}

function newPlayer(name) {
  return {
    name: cleanName(name),
    token: crypto.randomBytes(24).toString('hex'),
    streamId: newStreamId(),
    ready: false,
    res: null,
    lastSeen: Date.now(),
    presenceTimer: null
  };
}

function findIdx(room, token) {
  return room.players.findIndex(p => p.token === String(token || ''));
}

function findByStream(streamId) {
  const hit = streamIndex.get(String(streamId || ''));
  if (!hit) return null;
  const room = rooms.get(hit.code);
  if (!room) return null;
  const index = findIdx(room, hit.token);
  if (index < 0) return null;
  return { room, index, player: room.players[index] };
}

function registerStream(player, code) {
  player._code = code;
  streamIndex.set(player.streamId, { code, token: player.token });
}

function unindexPlayer(player) {
  if (player.streamId) streamIndex.delete(player.streamId);
}

function rotateStream(player, code) {
  unindexPlayer(player);
  player.streamId = newStreamId();
  registerStream(player, code);
  return player.streamId;
}

function clearPresenceTimer(player) {
  if (player.presenceTimer) {
    clearTimeout(player.presenceTimer);
    player.presenceTimer = null;
  }
}

function isOnline(player) {
  return Boolean(player.res) || (Date.now() - (player.lastSeen || 0) < ONLINE_MS);
}

function clearTimer(room) {
  if (room.timer) clearTimeout(room.timer);
  room.timer = null;
}

module.exports = {
  ONLINE_MS,
  rooms,
  streamIndex,
  newCode,
  newStreamId,
  cleanName,
  cleanCode,
  newPlayer,
  findIdx,
  findByStream,
  registerStream,
  unindexPlayer,
  rotateStream,
  clearPresenceTimer,
  isOnline,
  clearTimer
};
