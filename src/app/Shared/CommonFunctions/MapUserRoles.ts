// MapUserRoles.ts
// Utility to map numeric role IDs to a UserRoles enum and readable names.

export enum UserRoles {
  Admin = 0,
  Doctor = 1,
  Receptionist = 2,
  Patient = 3,
}

const ROLE_NAMES: Record<number, string> = {
  [UserRoles.Admin]: 'Admin',
  [UserRoles.Doctor]: 'Doctor',
  [UserRoles.Receptionist]: 'Receptionist',
  [UserRoles.Patient]: 'Patient',
};

/**
 * Map a numeric role id to a readable string.
 * Returns 'Unknown' for unmapped values.
 */
export function mapRoleNumberToName(role?: number | null): string {
  if (typeof role !== 'number' || Number.isNaN(role)) return 'Unknown';
  return ROLE_NAMES[role] ?? 'Unknown';
}

/**
 * Map a numeric role id to the UserRoles enum value if known, otherwise undefined.
 */
export function mapRoleNumberToEnum(role?: number | null): UserRoles | undefined {
  if (typeof role !== 'number' || Number.isNaN(role)) return undefined;
  return Object.values(UserRoles).includes(role as UserRoles) ? (role as UserRoles) : undefined;
}

/**
 * Attach roleName (and optional roleEnum) to each user object in an array.
 * - users: array of user-like objects
 * - roleProp: property name on the user object that holds the numeric role (default: "role")
 *
 * Returns a new array (does not mutate original objects).
 */
export function mapUsersWithRoleName<T extends Record<string, any>>(
  users: T[],
  roleProp: string = 'role',
  attachEnum = false
): (T & { roleName: string; roleEnum?: UserRoles | undefined })[] {
  return users.map((user) => {
    const roleValue = typeof user === 'object' && user !== null ? Number(user[roleProp]) : NaN;
    const roleName = mapRoleNumberToName(roleValue);
    const roleEnum = attachEnum ? mapRoleNumberToEnum(roleValue) : undefined;
    return {
      ...user,
      roleName,
      ...(attachEnum ? { roleEnum } : {}),
    };
  });
}
export function enumToDropdown<T extends object>(enumObj: T): { key: string; value: number }[] {
  return Object.keys(enumObj)
    .filter((key) => isNaN(Number(key)))
    .map((key) => ({
      key,
      value: (enumObj as any)[key],
    }));
}

export function getEnumLabel<T extends object>(enumObj: T, value: number): string {
  return (enumObj as any)[value] ?? 'Unknown';
}
