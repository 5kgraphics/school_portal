import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';
import path from 'path';

async function analyzeImages() {
  const zai = await ZAI.create();
  
  const images = [
    { p: 'upload/pasted_image_1772326714231.jpg', name: 'Pasted Image' },
    { p: 'upload/WhatsApp Image 2026-02-28 at 5.35.47 PM.jpeg', name: 'WhatsApp Image' }
  ];
  
  for (const img of images) {
    try {
      const fullPath = path.join(process.cwd(), img.p);
      if (!fs.existsSync(fullPath)) {
        console.log(`\n=== ${img.name} ===`);
        console.log('File not found:', fullPath);
        continue;
      }
      
      const imageBuffer = fs.readFileSync(fullPath);
      const base64Image = imageBuffer.toString('base64');
      
      const response = await zai.chat.completions.createVision({
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Describe this image in detail. What is shown? Is it a document, photo, receipt, or form? Extract any text visible. Is this related to a school/college payment or student record?'
              },
              {
                type: 'image_url',
                image_url: { url: `data:image/jpeg;base64,${base64Image}` }
              }
            ]
          }
        ],
        thinking: { type: 'disabled' }
      });
      
      console.log(`\n=== ${img.name} ===`);
      console.log(response.choices[0]?.message?.content);
    } catch (error: any) {
      console.error(`Error analyzing ${img.name}:`, error.message);
    }
  }
}

analyzeImages();
