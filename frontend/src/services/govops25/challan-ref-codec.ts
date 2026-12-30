function mod11Char(tenDigits: string): string {
  let s = 0;
  for (let i = 0; i < tenDigits.length; i += 1) s += Number(tenDigits[i]) * (11 - i);
  const rem = s % 11;
  return rem === 10 ? 'X' : String(rem);
}

export function formatChallanCode(year: number, seq: number): string {
  if (!Number.isInteger(year) || year < 2000 || year > 2099 || !Number.isInteger(seq) || seq < 1 || seq > 999999) {
    throw new Error('Invalid challan year or sequence');
  }
  const y = String(year).padStart(4, '0');
  const s = String(seq).padStart(6, '0');
  return `CH-${y}-${s}-${mod11Char(y + s)}`;
}

export function verifyChallanCode(code: string): boolean {
  const norm = code.trim().toUpperCase();
  if (!/^CH-\d{4}-\d{6}-[0-9X]$/.test(norm)) return false;
  return mod11Char(norm.slice(3, 7) + norm.slice(8, 14)) === norm[15];
}
