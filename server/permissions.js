const TEACHER_PERMISSIONS = new Set([
    'KICK_USER',
    'EDIT_CANVAS',
    'EDIT_PROBLEM',
    'BROADCAST_FOCUS',
    'TOGGLE_CANVAS_ACCESS',
    'GRANT_CANVAS_ACCESS',
    'RUN_CODE'
]);

export const PERMISSIONS = Object.freeze({
    teacher: TEACHER_PERMISSIONS,
    host: TEACHER_PERMISSIONS,
    student: new Set(['RUN_CODE'])
});

export const canvasWriters = new Map();
export const kickedUsers = new Map();

export function canPerform(role, action, tempGrants = {}) {
    if (PERMISSIONS[role]?.has(action)) return true;
    return action === 'EDIT_CANVAS' && tempGrants.canDraw === true;
}

export function isCanvasWriter(roomId, userId, role = 'student') {
    if (role === 'teacher' || role === 'host') return true;
    return typeof userId === 'string' &&
        canvasWriters.get(roomId)?.has(userId) === true;
}


