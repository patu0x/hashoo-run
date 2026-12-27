import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(resolve(root, 'design/ASSET_MANIFEST.json'), 'utf8'));
const inspect = (asset) => {
  const path = resolve(root, asset.path);
  if (!existsSync(path)) return { ...asset, audit: 'missing' };
  if (!asset.width) return { ...asset, audit: 'exists-unreviewed' };
  const bytes = readFileSync(path);
  if (bytes.length < 33 || bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    return { ...asset, audit: 'invalid-png' };
  }
  const actualWidth = bytes.readUInt32BE(16);
  const actualHeight = bytes.readUInt32BE(20);
  return { ...asset, actualWidth, actualHeight,
    audit: actualWidth === asset.width && actualHeight === asset.height ? 'exists-unreviewed' : 'invalid-size' };
};
const assets = manifest.assets.map(inspect);
const source = manifest.source_art.map(a => ({ ...a, exists: existsSync(resolve(root, a.path)) }));
const summary = Object.fromEntries(['missing', 'exists-unreviewed', 'invalid-png', 'invalid-size']
  .map(status => [status, assets.filter(a => a.audit === status).length]));
const rows = assets.map(a => `| ${a.stage} | \`${a.path}\` | ${a.width ? `${a.width}×${a.height}` : 'Theo format / license'} | ${a.frame_count ? `${a.frame_count} × ${a.frame_width}×${a.frame_height}; ${a.columns}×${a.rows}` : '—'} | ${a.audit} | ${a.notes.replaceAll('|', '/')} |`);
const document = [
  '# Asset audit — HASHOO RUN', '',
  `Kiểm tra filesystem: ${new Date().toISOString()}. Tổng ${assets.length} production asset.`, '',
  `Thiếu: ${summary.missing}. Có nhưng chưa duyệt: ${summary['exists-unreviewed']}. Sai PNG/kích thước: ${summary['invalid-png'] + summary['invalid-size']}.`, '',
  'Chỉ kiểm tra tồn tại/header/kích thước; không chứng minh alpha sạch, frame đúng, animation, seams hoặc quyền sử dụng. Không thay đổi status trong manifest gốc.', '',
  '## Nguồn có sẵn', '',
  ...source.map(s => `- \`${s.path}\`: ${s.exists ? 'có' : 'THIẾU'}; ${s.layout ?? s.status}. ${s.note ?? ''}`), '',
  'Hai ảnh design/concept.png và design/character-original.png đã được mở để đối chiếu; không phải production art. preview/Hashoo_Run_Intro_Animatic.mp4 chỉ là animatic tham khảo.', '',
  '## Danh sách production', '',
  '| Mốc | Path chính xác | Toàn ảnh (px) | Frame / ô / grid | Audit | Mẫu hình / điều kiện |',
  '|---|---|---|---|---|---|', ...rows, '',
  '## Điều kiện nhập', '',
  '- Sprite PNG RGBA nền trong, margin/spacing 0; thứ tự trái sang phải rồi trên xuống dưới. Baseline Hashoo y=58, Guardian y=120; frame không đổi anchor.',
  '- Hashoo tròn tím, ụ tai ngắn, kính xanh, balô nâu; animation từng hành động theo ASSET_PROMPTS.md. Không lặp một hình tĩnh để giả đủ frame.',
  '- Quái từng silhouette riêng; VFX tách khỏi body. HSK bạc–đen theo design/hsk-reference.webp, không coin vàng.',
  '- Intro sáu shot đúng storyboard với layer plane/propeller/cloud/storm/HSK/Hashoo để chuyển động độc lập; ảnh full-frame tĩnh chưa đáp ứng cutscene cuối.',
  '- Xem frame 100%/300% và animation trong preview trước khi đánh dấu ready. Background thử lặp ngang; tiles thử 3×3.',
  '- Font có dấu tiếng Việt và license; audio nguyên bản/hợp lệ. Tạm im lặng khi thiếu audio.', '',
  '## Bổ sung ưu tiên nếu tạo ảnh bị chặn', '',
  'Cần trước: Hashoo run/idle/jump/duck/cast/hit/defeat, mushroom/slime move/hit/death, forest far/middle/near + tiles, projectile/impact và HSK pickup/HUD. Tiếp theo UI/menu và sáu shot intro; boss sau slice. Dùng đúng từng path/kích thước/frame trong bảng, không gửi lại collage hoặc ảnh reference để thay thế sprite.', '',
].join('\n');
writeFileSync(resolve(root, 'ASSET_AUDIT.md'), document, 'utf8');
writeFileSync(resolve(root, 'assets/audit-report.json'), JSON.stringify({ checkedAt: new Date().toISOString(), summary, source, assets }, null, 2) + '\n');
console.log(JSON.stringify(summary));
console.log('Wrote ASSET_AUDIT.md and assets/audit-report.json');
