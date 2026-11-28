/* The highlight follows the written plan. It does not read live flight or train operations. */
(() => {
  const tripDates = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'];
  const timePattern = /^(\d{1,2}):(\d{2})(?:\s*[–-]\s*(\d{1,2}):(\d{2}))?/;

  function clockInJapan(now) {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(now).filter(part => part.type !== 'literal').map(part => [part.type, part.value]));
    return { date: `${parts.year}-${parts.month}-${parts.day}`,
      minutes: Number(parts.hour) * 60 + Number(parts.minute),
      label: `${parts.hour}:${parts.minute}` };
  }

  function readRows(day) {
    return [...day.querySelectorAll('.day-body > .table-wrap tbody tr')].flatMap(row => {
      const cells = row.querySelectorAll('td');
      if (cells.length < 2) return [];
      const timeText = cells[0].textContent.trim();
      const match = timeText.match(timePattern);
      if (!match) return [];
      return [{ row, timeText, activity: cells[1].textContent.trim(),
        start: Number(match[1]) * 60 + Number(match[2]),
        end: match[3] ? Number(match[3]) * 60 + Number(match[4]) : null }];
    });
  }

  function getState(clock, days) {
    const dayIndex = tripDates.indexOf(clock.date);
    if (dayIndex < 0) {
      return { phase: clock.date < tripDates[0] ? 'before-trip' : 'after-trip', dayIndex };
    }
    const rows = days[dayIndex] || [];
    const nextIndex = rows.findIndex(item => item.start > clock.minutes);
    if (nextIndex === 0) return { phase: 'before-first', dayIndex, next: rows[0] };
    const currentIndex = nextIndex < 0 ? rows.length - 1 : nextIndex - 1;
    const current = rows[currentIndex];
    const next = nextIndex < 0 ? null : rows[nextIndex];
    if (!current) return { phase: 'empty', dayIndex };
    if (current.end !== null && clock.minutes >= current.end) {
      return { phase: next ? 'between' : 'finished-day', dayIndex, next };
    }
    return { phase: 'current', dayIndex, current, next };
  }

  function mount() {
    const dayElements = tripDates.map((_, index) => document.getElementById(`day${index + 1}`));
    if (dayElements.some(day => !day)) return;
    const days = dayElements.map(readRows);
    const toolbar = document.querySelector('.toolbar');
    if (!toolbar) return;
    const status = document.createElement('section');
    status.className = 'live-status';
    status.setAttribute('aria-label', '현재 여행 일정');
    const actions = document.querySelector('.mobile-actions');
    (actions || toolbar).after(status);

    function render() {
      const clock = clockInJapan(new Date());
      const state = getState(clock, days);
      document.querySelectorAll('.day.is-today, .day tr.is-current').forEach(el => {
        el.classList.remove('is-today', 'is-current');
      });
      const label = document.createElement('div');
      label.className = 'live-status-copy';
      const title = document.createElement('strong');
      const detail = document.createElement('span');
      const nextLine = document.createElement('small');
      let target = null;
      if (state.dayIndex >= 0) {
        dayElements[state.dayIndex].classList.add('is-today');
        target = dayElements[state.dayIndex];
      }
      if (state.phase === 'before-trip') {
        title.textContent = '여행 시작 전';
        detail.textContent = '첫 일정: 11/30 07:45 대구에서 자가용 출발';
      } else if (state.phase === 'after-trip') {
        title.textContent = '여행 일정 종료';
        detail.textContent = '2026년 12월 3일 귀국 일정까지 표시했습니다.';
      } else if (state.phase === 'current') {
        state.current.row.classList.add('is-current');
        target = state.current.row;
        title.textContent = `${state.dayIndex + 1}일차 · 현재 예상 일정`;
        detail.textContent = `${state.current.timeText}  ${state.current.activity}`;
        if (state.next) nextLine.textContent = `다음: ${state.next.timeText}  ${state.next.activity}`;
      } else if (state.phase === 'before-first' || state.phase === 'between') {
        title.textContent = `${state.dayIndex + 1}일차 · 다음 일정 대기`;
        detail.textContent = `${state.next.timeText}  ${state.next.activity}`;
      } else {
        title.textContent = `${state.dayIndex + 1}일차 · 계획된 일정 종료`;
        detail.textContent = '다음 이동이 있으면 실제 교통편과 예약 내역을 확인하세요.';
      }
      label.append(title, detail);
      if (nextLine.textContent) label.append(nextLine);
      const meta = document.createElement('div');
      meta.className = 'live-status-meta';
      const time = document.createElement('span');
      time.textContent = `일본 현지 ${clock.label}`;
      meta.append(time);
      if (target) {
        const link = document.createElement('a');
        link.href = `#day${state.dayIndex + 1}`;
        link.textContent = '해당 일정 보기';
        link.addEventListener('click', event => {
          event.preventDefault();
          target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
        });
        meta.append(link);
      }
      status.replaceChildren(label, meta);
      status.dataset.phase = state.phase;
    }
    render();
    setInterval(render, 30_000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  }

  if (typeof window !== 'undefined') window.travelScheduleLogic = { clockInJapan, getState };
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', mount);
})();
