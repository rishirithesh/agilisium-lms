const Module = require('module');
const path = require('path');

// Simple resolver to map '@/...' -> project root './...'
const origResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, isMain, options) {
  if (typeof request === 'string' && request.startsWith('@/')) {
    const mapped = path.join(process.cwd(), request.slice(2));
    return origResolve.call(this, mapped, parent, isMain, options);
  }
  return origResolve.call(this, request, parent, isMain, options);
};

// Load env and run the compiled job runner
require('dotenv').config();
require('./scripts/run-jobs.js');
