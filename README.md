# wall-time-arithmetic-ts

Adds and subtracts hours and minutes to a local wall-clock time, carrying across midnight and wrapping past 24 hours, without any date or timezone context.

```js
import { addHours, addMinutes, formatTime, parseTime } from 'wall-time-arithmetic-ts';

addMinutes('23:30', 45); // '00:15'
addHours('00:15', -1);    // '23:15'
formatTime(parseTime('09:05') + 120); // '11:05'
```

## Why this exists

Date libraries usually force you to pick a date and a timezone before you can do simple clock arithmetic. Sometimes you genuinely only have a wall-clock time — a store that closes at 23:30 plus a 45-minute task, a shift that starts at 06:00 minus a 30-minute commute — and attaching a fake date or zone just to add minutes invites off-by-one errors around DST and midnight. This library treats a time as a pure minute offset in a 24-hour cycle, so `23:30 + 45` is always `00:15` and there is no hidden context to get wrong.

The trade-off is that it cannot tell you anything about absolute instants. If you need to know how many real hours separate two times on a specific date, use a full date library. This one is deliberately smaller.

## API

- `parseTime(timeString)` — returns the number of minutes since midnight. Throws `WallTimeError` if the string is not `HH:MM` with hours 0–23 and minutes 0–59.
- `formatTime(totalMinutes)` — returns an `HH:MM` string, wrapping into `[0, 1440)`.
- `addMinutes(timeString, deltaMinutes)` — returns a new `HH:MM` string. `deltaMinutes` must be an integer.
- `addHours(timeString, deltaHours)` — same as `addMinutes` with `deltaHours * 60`. `deltaHours` must be an integer.
- `WallTimeError` — error class thrown for invalid input.

## Awkward edge

`addMinutes` and `addHours` wrap modulo 24 hours, so `addMinutes('10:00', 1440)` returns `'10:00'`. If you need to distinguish "the next day at 10:00" from "today at 10:00", this library is not the right tool; it has no concept of days.

## Design notes

The window stores values eagerly rather than keeping running aggregates. Running
sums drift with floating point over long streams, and recomputing from a small
buffer is cheap enough that the drift is not worth the speed.

## Limitations

Values are coerced to floats, so very large integers lose precision. If you need
exact integer aggregates over a window, this is the wrong tool.

## Performance

The window keeps a bounded buffer, so `push` is constant time and memory does not
grow with the length of the stream. `peak` and `trough` are linear in the window
size, which is the trade that keeps `push` cheap.

