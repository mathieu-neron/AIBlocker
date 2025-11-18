const sharp = require('sharp');
const fs = require('fs');

async function createIcon(size) {
  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" fill="#4285f4"/>
      <text x="50%" y="50%" font-size="${size * 0.6}" fill="white" text-anchor="middle" dominant-baseline="middle" font-family="Arial">AI</text>
    </svg>
  `;

  await sharp(Buffer.from(svg))
    .png()
    .toFile(`public/icons/icon${size}.png`);

  console.log(`Created icon${size}.png`);
}

async function main() {
  await createIcon(16);
  await createIcon(48);
  await createIcon(128);
  console.log('All icons created successfully!');
}

main().catch(console.error);