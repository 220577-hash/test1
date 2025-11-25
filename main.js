import { exec } from 'yt-dlp-exec';
import { tmpdir } from 'os';
import { join } from 'path';
import fs from 'fs/promises';

export default async function handler(req, res) {
  const url = req.query.url;
  if (!url) return res.status(400).send('URLが必要です');

  // 一時ファイルパス
  const tempFile = join(tmpdir(), `video_${Date.now()}.mp4`);

  try {
    // yt-dlpで動画をmp4に変換して一時ファイルに保存
    await exec(url, {
      output: tempFile,
      format: 'mp4',
    });

    // ダウンロード用ヘッダ
    res.setHeader('Content-Disposition', 'attachment; filename="video.mp4"');
    res.setHeader('Content-Type', 'video/mp4');

    // ファイル送信
    const fileBuffer = await fs.readFile(tempFile);
    res.send(fileBuffer);

    // 一時ファイル削除
    await fs.unlink(tempFile);
  } catch (err) {
    console.error(err);
    res.status(500).send('動画の取得に失敗しました');
  }
}
