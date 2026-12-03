export type Booking = {
  id: string;
  title: string;
  host: string;
  start: Date;
  end: Date;
};

export type Room = {
  id: string;
  name: string;
  capacity: number;
  building: string;
  equipment: string[];
  blocked: boolean;
  blockedReason?: string;
  bookings: Booking[];
};

const HOUR = 60 * 60 * 1000;
const MIN = 60 * 1000;

// Builds the fictional campus relative to the moment the session started.
// Every call creates fresh arrays, so each room's bookings are independent.
export function buildRooms(anchor: Date): Room[] {
  const base = new Date(anchor);
  base.setSeconds(0, 0);

  const at = (offsetMs: number) => new Date(base.getTime() + offsetMs);

  return [
    {
      id: 'A101',
      name: 'Athena Seminar Room',
      capacity: 10,
      building: 'North Pavilion',
      equipment: ['Projector', 'Whiteboard'],
      blocked: false,
      bookings: [
        {
          id: 'b1',
          title: 'Intro to Algorithms',
          host: 'Prof. Adeyemi',
          start: at(1 * HOUR),
          end: at(2 * HOUR),
        },
        {
          id: 'b2',
          title: 'Faculty Strategy Review',
          host: 'Dean Whitfield',
          start: at(4 * HOUR),
          end: at(5 * HOUR + 30 * MIN),
        },
      ],
    },
    {
      id: 'B202',
      name: 'Curie Workshop',
      capacity: 20,
      building: 'Science Wing',
      equipment: ['Projector', 'Computer'],
      blocked: false,
      bookings: [
        {
          id: 'b3',
          title: 'Quantum Chemistry Lab',
          host: 'Dr. Patel',
          start: at(2 * HOUR),
          end: at(3 * HOUR),
        },
        {
          id: 'b4',
          title: 'Student Council Sync',
          host: 'M. Okafor',
          start: at(5 * HOUR),
          end: at(6 * HOUR),
        },
      ],
    },
    {
      id: 'C303',
      name: 'Turing Meeting Room',
      capacity: 30,
      building: 'East Block',
      equipment: ['Whiteboard', 'Computer'],
      blocked: false,
      bookings: [
        {
          id: 'b5',
          title: 'Design Critique',
          host: 'Prof. Lindqvist',
          start: at(1 * HOUR + 30 * MIN),
          end: at(2 * HOUR + 30 * MIN),
        },
        {
          id: 'b6',
          title: 'Graduate Seminar',
          host: 'Dr. Mensah',
          start: at(3 * HOUR),
          end: at(4 * HOUR),
        },
      ],
    },
    {
      id: 'D404',
      name: 'Newton Lab',
      capacity: 40,
      building: 'Science Wing',
      equipment: ['Projector', 'Whiteboard', 'Computer'],
      blocked: true,
      blockedReason: 'Closed for equipment maintenance until further notice.',
      bookings: [],
    },
  ];
}
