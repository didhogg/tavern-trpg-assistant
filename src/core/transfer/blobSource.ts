// 导入文件里的一份 blobs/<哈希>：用到时才解，解出来当场核内容哈希；图片按图片核，地图原件什么格式都收。
import { TrpgError } from '../errors'
import { assertImage, blobMimeOf } from '../files/images'
import type { ZipReader } from '../files/zip'
import { hashFile } from '../files/file-store'

export interface BlobSource { size: number; read(): Promise<{ bytes: Uint8Array; mime: string }> }

export function blobSource(files: ZipReader, hash: string, original: boolean): BlobSource {
  const name = 'blobs/' + hash
  return {
    size: files.size(name),
    async read() {
      const bytes = await files.read(name)
      if (await hashFile(bytes) !== hash) throw new TrpgError('E_BAD_CONTENT', `文件内容损坏：图片「${hash.slice(0, 12)}」的哈希不一致`)
      if (!original) assertImage(hash, bytes)
      return { bytes, mime: blobMimeOf(bytes) }
    },
  }
}
