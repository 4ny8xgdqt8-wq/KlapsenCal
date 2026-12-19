export function calculateRecurrenceDates(startDateStr, recurrenceType, durationType) {
  if (!recurrenceType || recurrenceType === "none") {
    return [startDateStr];
  }

  const [startYear, startMonth, startDay] = startDateStr.split("-").map(Number);
  const startDate = new Date(startYear, startMonth - 1, startDay, 12, 0, 0);

  let maxMonths = 36;
  if (durationType === "3m") maxMonths = 3;
  else if (durationType === "6m") maxMonths = 6;
  else if (durationType === "1y") maxMonths = 12;
  else if (durationType === "2y") maxMonths = 24;
  else if (durationType === "forever") {
    const today = new Date();
    maxMonths = Math.max(60, (today.getFullYear() - startYear) * 12 + today.getMonth() - (startMonth - 1) + 24);
  }

  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + maxMonths);

  const dates = [];
  let cur = new Date(startDate);

  if (recurrenceType === "weekly") {
    while (cur <= endDate) {
      const y = cur.getFullYear();
      const m = String(cur.getMonth() + 1).padStart(2, "0");
      const d = String(cur.getDate()).padStart(2, "0");
      dates.push(`${y}-${m}-${d}`);
      cur.setDate(cur.getDate() + 7);
    }
  } else if (recurrenceType === "biweekly") {
    while (cur <= endDate) {
      const y = cur.getFullYear();
      const m = String(cur.getMonth() + 1).padStart(2, "0");
      const d = String(cur.getDate()).padStart(2, "0");
      dates.push(`${y}-${m}-${d}`);
      cur.setDate(cur.getDate() + 14);
    }
  } else if (recurrenceType === "monthly") {
    let step = 0;
    while (step <= maxMonths) {
      const targetMonthIndex = startMonth - 1 + step;
      const tempDate = new Date(startYear, targetMonthIndex, 1, 12, 0, 0);
      const daysInMonth = new Date(
        tempDate.getFullYear(),
        tempDate.getMonth() + 1,
        0,
      ).getDate();
      const targetDate = new Date(
        tempDate.getFullYear(),
        tempDate.getMonth(),
        Math.min(startDay, daysInMonth),
        12,
        0,
        0,
      );
      const y = targetDate.getFullYear();
      const m = String(targetDate.getMonth() + 1).padStart(2, "0");
      const d = String(targetDate.getDate()).padStart(2, "0");
      dates.push(`${y}-${m}-${d}`);
      step++;
    }
  } else if (
    recurrenceType === "every2months" ||
    recurrenceType === "every3months"
  ) {
    const stepSize = recurrenceType === "every2months" ? 2 : 3;
    const targetWeekday = startDate.getDay(); // 0 = So, 1 = Mo, ..., 5 = Fr, 6 = Sa
    const nth = Math.floor((startDay - 1) / 7) + 1; // 1., 2., 3., 4. oder 5. Wochentag im Monat

    let step = 0;
    while (step <= maxMonths) {
      const targetMonthIndex = startMonth - 1 + step;
      const firstDay = new Date(startYear, targetMonthIndex, 1, 12, 0, 0);
      const tempYear = firstDay.getFullYear();
      const tempMonth = firstDay.getMonth();
      const firstWeekday = firstDay.getDay();
      const dayOffset = (targetWeekday - firstWeekday + 7) % 7;
      let day = 1 + dayOffset + (nth - 1) * 7;

      const daysInTargetMonth = new Date(tempYear, tempMonth + 1, 0).getDate();
      // Falls ein Monat ausnahmsweise keinen 5. Wochentag hat, auf den letzten (4.) fallen
      if (day > daysInTargetMonth) {
        day -= 7;
      }

      const targetDate = new Date(tempYear, tempMonth, day, 12, 0, 0);
      const y = targetDate.getFullYear();
      const m = String(targetDate.getMonth() + 1).padStart(2, "0");
      const d = String(targetDate.getDate()).padStart(2, "0");
      dates.push(`${y}-${m}-${d}`);

      step += stepSize;
    }
  } else if (recurrenceType === "yearly") {
    const yearsCount = Math.max(1, Math.round(maxMonths / 12));
    for (let step = 0; step <= yearsCount; step++) {
      const targetDate = new Date(
        startYear + step,
        startMonth - 1,
        startDay,
        12,
        0,
        0,
      );
      const y = targetDate.getFullYear();
      const m = String(targetDate.getMonth() + 1).padStart(2, "0");
      const d = String(targetDate.getDate()).padStart(2, "0");
      dates.push(`${y}-${m}-${d}`);
    }
  }

  return dates.length > 0 ? dates : [startDateStr];
}

