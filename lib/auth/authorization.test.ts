import test from 'node:test';
import assert from 'node:assert/strict';
import { canManageSystem } from './authorization';

test('canManageSystem returns true for ADMIN and SYSTEM_ADMIN roles', () => {
  assert.equal(canManageSystem({ roles: ['ADMIN'], perms: [] }), true);
  assert.equal(canManageSystem({ roles: ['SYSTEM_ADMIN'], perms: [] }), true);
  assert.equal(canManageSystem({ roles: ['admin'], perms: [] }), true); // Case-insensitive
  assert.equal(canManageSystem({ roles: ['system_admin'], perms: [] }), true);
});

test('canManageSystem returns true for system permissions', () => {
  assert.equal(canManageSystem({ roles: ['USER'], perms: ['*'] }), true);
  assert.equal(canManageSystem({ roles: ['USER'], perms: ['SYSTEM:*'] }), true);
  assert.equal(canManageSystem({ roles: ['USER'], perms: ['system:*'] }), true);
  assert.equal(canManageSystem({ roles: ['USER'], perms: ['SYSTEM:MANAGE'] }), true);
});

test('canManageSystem returns false for non-privileged users or null', () => {
  assert.equal(canManageSystem(null), false);
  assert.equal(canManageSystem(undefined), false);
  assert.equal(canManageSystem({ roles: ['STAFF'], perms: ['PRODUCT:VIEW', 'STORE:VIEW'] }), false);
  assert.equal(canManageSystem({ roles: [], perms: [] }), false);
});
