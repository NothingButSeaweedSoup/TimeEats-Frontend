import * as XLSX from 'xlsx'
import request from './request'

export function downloadExcel(rows, filename) {
  if (!rows || rows.length === 0) return
  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  XLSX.writeFile(wb, filename + '.xlsx')
}

export async function logExport(shopId, detail) {
  try {
    await request({ url: `/api/shops/${shopId}/operation-logs`, method: 'post', data: { detail } })
  } catch {}
}
