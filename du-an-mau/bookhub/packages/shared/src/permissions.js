const GRANTS = {
  CUSTOMER: ['order:create', 'order:read:own', 'review:create', 'wishlist:write'],
  STAFF: ['order:create', 'order:read', 'order:update', 'book:write', 'stock:adjust', 'return:handle', 'review:moderate', 'content:write', 'report:read'],
  ADMIN: ['*'],
};

export function can(role, permission) {
  const grants = GRANTS[role] ?? [];
  return grants.includes('*') || grants.includes(permission);
}

export const permissionsOf = (role) => [...(GRANTS[role] ?? [])];
