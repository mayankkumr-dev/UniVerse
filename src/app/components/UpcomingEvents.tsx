import { Calendar, MapPin, Clock } from "lucide-react";

interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  attendees: number;
  color: string;
}

const events: Event[] = [
  {
    id: "1",
    title: "Tech Talk: AI & Future",
    date: "Feb 18, 2026",
    time: "4:00 PM",
    location: "Auditorium Hall A",
    attendees: 234,
    color: "from-primary to-primary/80",
  },
  {
    id: "2",
    title: "Career Fair 2026",
    date: "Feb 20, 2026",
    time: "10:00 AM",
    location: "Main Campus Ground",
    attendees: 1205,
    color: "from-secondary to-secondary/80",
  },
  {
    id: "3",
    title: "Coding Hackathon",
    date: "Feb 25, 2026",
    time: "9:00 AM",
    location: "CS Department",
    attendees: 456,
    color: "from-purple-500 to-purple-600",
  },
];

export function UpcomingEvents() {
  return (
    <div className="glass-card border rounded-2xl p-5 transition-all">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
        <Calendar className="w-4 h-4 text-blue-600" />
        Upcoming Events
      </h3>
      <div className="space-y-4">
        {events.map((event) => (
          <div
            key={event.id}
            className="group cursor-pointer border border-border/50 rounded-xl p-4 hover:border-blue-300 dark:hover:border-blue-600/50 transition-all"
          >
            <div className={`inline-block px-3 py-1 rounded-full bg-gradient-to-r ${event.color} text-white text-xs mb-2`}>
              {event.attendees} attending
            </div>
            <h4 className="text-sm font-medium text-foreground group-hover:text-blue-600 transition-colors">
              {event.title}
            </h4>
            <div className="mt-2 space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>{event.date} · {event.time}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin className="w-3 h-3" />
                <span>{event.location}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <button className="w-full mt-4 py-2 text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors">
        View All Events →
      </button>
    </div>
  );
}