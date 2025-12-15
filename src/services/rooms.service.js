// Service for room management operations

// Mock data - Replace with actual API calls
export const fetchRooms = async () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([
                {
                    id: '1',
                    roomNumber: '101',
                    floor: '1',
                    type: 'private',
                    bedQuantity: 1,
                    bedCharges: 5000,
                    bedStatus: 'available',
                    status: 'available',
                },
                {
                    id: '2',
                    roomNumber: '102',
                    floor: '1',
                    type: 'semi-private',
                    bedQuantity: 2,
                    bedCharges: 3000,
                    bedStatus: 'available',
                    status: 'available',
                },
                {
                    id: '3',
                    roomNumber: '201',
                    floor: '2',
                    type: 'general',
                    bedQuantity: 4,
                    bedCharges: 1500,
                    bedStatus: 'reserved',
                    status: 'reserved',
                },
                {
                    id: '4',
                    roomNumber: '301',
                    floor: '3',
                    type: 'icu',
                    bedQuantity: 1,
                    bedCharges: 8000,
                    bedStatus: 'available',
                    status: 'available',
                },
                {
                    id: '5',
                    roomNumber: '202',
                    floor: '2',
                    type: 'deluxe',
                    bedQuantity: 1,
                    bedCharges: 4000,
                    bedStatus: 'under-maintenance',
                    status: 'under-maintenance',
                },
            ]);
        }, 500);
    });
};

export const createRoom = async (data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ id: Date.now().toString(), ...data });
        }, 1000);
    });
};

export const updateRoom = async (id, data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ id, ...data });
        }, 1000);
    });
};

export const deleteRoom = async (id) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ success: true, id });
        }, 500);
    });
};

export const fetchRoomById = async (id) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const rooms = [
                {
                    id: '1',
                    roomNumber: '101',
                    floor: '1',
                    type: 'private',
                    bedQuantity: 1,
                    bedCharges: 5000,
                    bedStatus: 'available',
                    status: 'available',
                },
                {
                    id: '2',
                    roomNumber: '102',
                    floor: '1',
                    type: 'semi-private',
                    bedQuantity: 2,
                    bedCharges: 3000,
                    bedStatus: 'available',
                    status: 'available',
                },
                {
                    id: '3',
                    roomNumber: '201',
                    floor: '2',
                    type: 'general',
                    bedQuantity: 4,
                    bedCharges: 1500,
                    bedStatus: 'reserved',
                    status: 'reserved',
                },
                {
                    id: '4',
                    roomNumber: '301',
                    floor: '3',
                    type: 'icu',
                    bedQuantity: 1,
                    bedCharges: 8000,
                    bedStatus: 'available',
                    status: 'available',
                },
                {
                    id: '5',
                    roomNumber: '202',
                    floor: '2',
                    type: 'deluxe',
                    bedQuantity: 1,
                    bedCharges: 4000,
                    bedStatus: 'under-maintenance',
                    status: 'under-maintenance',
                },
            ];
            resolve(rooms.find((room) => room.id === id) || null);
        }, 500);
    });
};

