const certificatePath = '/online/verify_level_certificate/verify_certificate_level/142/1'

export const documents = new Map([
  [`${certificatePath}/1/38938`, {
    url: new URL('../1 lev pic-2.pdf', import.meta.url).href,
    title: 'Level 1 certificate',
  }],
  [`${certificatePath}/2/38938`, {
    url: new URL('../level 2 e3 c2.pdf', import.meta.url).href,
    title: 'Level 2 certificate',
  }],
])

export function getDocumentForPath(pathname) {
  return documents.get(pathname.replace(/\/$/, ''))
}
