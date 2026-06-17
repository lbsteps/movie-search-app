export function getKazakhTitle(item, fallback = '') {
  return item?.title_kk || item?.title || fallback
}
