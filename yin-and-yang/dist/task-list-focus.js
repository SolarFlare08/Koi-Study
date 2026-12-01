export function preserveTaskCheckFocus(control, getChecks, fallback) {
  const key = button => {
    const {task, occurrence} = button.closest('[data-task]').dataset;
    return JSON.stringify([task, occurrence]);
  };
  const visibleChecks = () => [...getChecks()].filter(button => !button.disabled && button.getClientRects().length);
  const checks = visibleChecks();
  const index = checks.indexOf(control);
  const current = key(control);
  const neighbors = index === -1 ? [] : [...checks.slice(index + 1), ...checks.slice(0, index).reverse()].map(key);

  return () => {
    const rendered = new Map(visibleChecks().map(button => [key(button), button]));
    const same = rendered.get(current);
    if (same) {
      same.focus({preventScroll:true});
      return;
    }
    const neighbor = neighbors.map(id => rendered.get(id)).find(Boolean);
    if (neighbor) neighbor.focus();
    else fallback()?.focus({preventScroll:true});
  };
}
