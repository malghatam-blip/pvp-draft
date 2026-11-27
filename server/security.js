'use strict';

const CREATE_LIMIT = Math.max(3, Number(process.env.CREATE_LIMIT) || 8);
const JOIN_LIMIT = Math.max(10, Number(process.env.JOIN_LIMIT) || 30);
const RATE_WINDOW_MS = 10 * 60 * 1000;
const TRUST_PROXY = ['1', 'true', 'yes'].includes(String(process.env.TRUST_PROXY || '').toLowerCase());

const createHits = new Map();
const joinHits = new Map();

function clientIp(req) {
  if (TRUST_PROXY) {
    const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (xf) return xf;
  }
  return req.socket.remoteAddress || 'unknown';
}

function rateLimit(map, ip, limit) {
  const now = Date.now();
  let row = map.get(ip);
  if (!row || now > row.reset) {
    row = { n: 0, reset: now + RATE_WINDOW_MS };
    map.set(ip, row);
  }
  row.n += 1;
  return row.n <= limit;
}

function allowCreate(req) {
  return rateLimit(createHits, clientIp(req), CREATE_LIMIT);
}

function allowJoin(req) {
  return rateLimit(joinHits, clientIp(req), JOIN_LIMIT);
}

function sweepRateLimits() {
  const now = Date.now();
  for (const map of [createHits, joinHits]) {
    for (const [ip, row] of map) {
      if (now > row.reset) map.delete(ip);
    }
  }
}

module.exports = {
  TRUST_PROXY,
  CREATE_LIMIT,
  JOIN_LIMIT,
  clientIp,
  allowCreate,
  allowJoin,
  sweepRateLimits
};
