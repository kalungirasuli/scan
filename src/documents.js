const certificatePath = '/online/verify_level_certificate/verify_certificate_level/142/1'

export const documents = new Map([
  [`${certificatePath}/1/38938`, certificate(1, '1 lev pic-2.pdf')],
  [`${certificatePath}/2/38938`, certificate(2, 'level 2 e3 c2.pdf')],
])

function certificate(level, sourceFilename) {
  const filename = `level-${level}-certificate.pdf`

  return {
    filename,
    source: new URL(`../${sourceFilename}`, import.meta.url),
    sourcePath: `/${encodeURIComponent(sourceFilename)}`,
    assetPath: `/certificates/${filename}`,
  }
}
