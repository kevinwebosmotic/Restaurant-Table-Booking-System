// Convert "HH:MM" to total minutes
const toMinutes = (time: string): number => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
};

// Convert total minutes back to "HH:MM"
const toTimeString = (minutes: number): string => {
    const h = Math.floor(minutes / 60).toString().padStart(2, "0");
    const m = (minutes % 60).toString().padStart(2, "0");
    return `${h}:${m}`;
};

// Merge contiguous or overlapping slots before generating
// e.g. [{start:"10:00", end:"13:00"}, {start:"13:00", end:"22:00"}] → [{start:"10:00", end:"22:00"}]
export const mergeSlots = (slots: { start: string; end: string }[]): { start: string; end: string }[] => {
    if (slots.length === 0) return [];

    // Sort by start time
    const sorted = [...slots].sort((a, b) => toMinutes(a.start) - toMinutes(b.start));

    const merged: { start: string; end: string }[] = [sorted[0]];

    for (let i = 1; i < sorted.length; i++) {
        const current = sorted[i];
        const last = merged[merged.length - 1];

        const currentStart = toMinutes(current.start);
        const lastEnd = toMinutes(last.end);

        // Contiguous (13:00 meets 13:00) or overlapping → merge
        if (currentStart <= lastEnd) {
            last.end = toMinutes(current.end) > lastEnd ? current.end : last.end;
        } else {
            merged.push({ start: current.start, end: current.end });
        }
    }

    return merged;
};

// Generate 1hr booking slots with 10min buffer from a single start→end range
export const generateSlots = (start: string, end: string): { start: string; end: string }[] => {
    const slots: { start: string; end: string }[] = [];
    const closing = toMinutes(end);

    let current = toMinutes(start);

    while (current < closing) {
        const slotEnd = current + 60; // 1 hour booking
        if (slotEnd > closing) break;

        slots.push({
            start: toTimeString(current),
            end: toTimeString(slotEnd)
        });

        current += 70; // 60 min slot + 10 min buffer
    }

    return slots;
};

// Main function: merge slots first, then generate all booking slots
export const generateAllSlots = (rawSlots: { start: string; end: string }[]): { start: string; end: string }[] => {
    const merged = mergeSlots(rawSlots);
    const allSlots: { start: string; end: string }[] = [];
    for (const slot of merged) {
        allSlots.push(...generateSlots(slot.start, slot.end));
    }
    return allSlots;
};
