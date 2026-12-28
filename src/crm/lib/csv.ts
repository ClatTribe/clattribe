/** Rows and cells of a CSV file, including quoted cells that hold commas, quotes or line breaks. Empty lines are left out. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = [], cell = '', quoted = false
  const endCell = () => { row.push(cell); cell = '' }
  const endRow = () => { endCell(); if (row.some(c => c.trim())) rows.push(row); row = [] }
  const chars = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (chars[i + 1] === '"') { cell += '"'; i++ }
      else quoted = false
    } else if (c === '"' && !cell.trim()) { cell = ''; quoted = true }
    else if (c === ',') endCell()
    else if (c === '\n') endRow()
    else cell += c
  }
  endRow()
  return rows
}

/** Students type some of these cells, so one that a spreadsheet would run as a formula gets a leading apostrophe. */
const safe = (cell: string) => (/^([=@\t]|[+-](?![\d\s]*$))/.test(cell) ? `'${cell}` : cell)

export const toCsv = (rows: string[][]) =>
  rows.map(row => row.map(cell => {
    const text = safe(String(cell ?? ''))
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }).join(',')).join('\n')
