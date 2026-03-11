export const generateSlots = (start: string, end: string) => {

  const slots: any[] = [];

  let current = new Date(`1970-01-01T${start}:00`);
  const closing = new Date(`1970-01-01T${end}:00`);

  while (current < closing) {

    let startTime = new Date(current);

    let endTime = new Date(current);
    endTime.setMinutes(endTime.getMinutes() + 60);

    if (endTime > closing) break;

    slots.push({
      start: startTime.toTimeString().substring(0,5),
      end: endTime.toTimeString().substring(0,5)
    });

    current.setMinutes(current.getMinutes() + 70); 
    // 60 min booking + 10 min buffer

  }

  return slots;
};