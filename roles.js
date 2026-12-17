const user = [
    "readRooms",
    "createBooking",
    "readOwnBookings",
    "updateOwnBookings",
    "deleteOwnBookings"
];

const admin = [
    ...user,
    "readAllBookings",
    "updateAllBookings",
    "deleteAllBookings",
    "createRoom",
    "updateRoom",
    "deleteRoom",
    "readUsers",
    "updateUser",
    "deleteUser"
];

export const permissions = {
    User: user,
    Admin: admin
};

export const ROLES = Object.keys(permissions);