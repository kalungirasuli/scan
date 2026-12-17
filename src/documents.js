export const documents = new Map([
  ['/34379/1', {
    url: new URL('../1 lev pic-2.pdf', import.meta.url).href,
    title: 'Level 1 certificate',
  }],
  ['/34379/2', {
    url: new URL('../level 2 e3 c2.pdf', import.meta.url).href,
    title: 'Level 2 certificate',
  }],
])

export function getDocumentForPath(pathname) {
  return documents.get(pathname.replace(/\/$/, ''))
}
