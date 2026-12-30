// Edit areas, time slots and how far ahead customers can book. The website reads them from here.
const AREAS = [
    "PECHS", "Clifton", "DHA", "Gulshan-e-Iqbal", "Gulistan-e-Johar", "North Nazimabad",
    "Nazimabad", "Federal B Area", "Bahadurabad", "Saddar", "Malir", "Korangi",
    "Scheme 33", "Bahria Town"
];

const SLOTS = [
    { label: "9 AM - 11 AM", start: 9 },
    { label: "11 AM - 1 PM", start: 11 },
    { label: "2 PM - 4 PM", start: 14 },
    { label: "4 PM - 6 PM", start: 16 }
];

const MAX_DAYS = 60;

// Date (YYYY-MM-DD) and hour in Karachi, whatever timezone the server uses
const now = (daysAhead = 0) => {
    const time = new Date(Date.now() + daysAhead * 86400000);
    const zone = { timeZone: "Asia/Karachi" };
    return {
        date: new Intl.DateTimeFormat("en-CA", zone).format(time),
        hour: Number(new Intl.DateTimeFormat("en-GB", { ...zone, hour: "2-digit", hourCycle: "h23" }).format(time))
    };
};

// Returns { field, message } when something is wrong, otherwise null
const checkBooking = ({ area, bookingDate, timeSlot }) => {
    if (!AREAS.includes(area)) return { field: "area", message: "Select your area" };

    const today = now();
    const isDate = /^\d{4}-\d{2}-\d{2}$/.test(bookingDate ?? "") && !Number.isNaN(Date.parse(bookingDate));
    if (!isDate || bookingDate < today.date || bookingDate > now(MAX_DAYS).date) {
        return { field: "bookingDate", message: `Choose a date within the next ${MAX_DAYS} days` };
    }

    const slot = SLOTS.find((s) => s.label === timeSlot);
    if (!slot) return { field: "timeSlot", message: "Select a time" };
    if (bookingDate === today.date && slot.start <= today.hour) {
        return { field: "timeSlot", message: "This time has passed. Choose a later one" };
    }

    return null;
};

module.exports = { AREAS, SLOTS, MAX_DAYS, checkBooking };
