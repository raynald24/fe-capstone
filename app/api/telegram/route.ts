// // app/api/telegram/route.ts
// import { NextResponse } from 'next/server';

// export async function GET(request: Request) {
//   try {
//     const { searchParams } = new URL(request.url);
//     const offset = searchParams.get('offset') || '0';
//     const token = process.env.TELEGRAM_BOT_TOKEN;
    
//     if (!token) {
//       return NextResponse.json(
//         { error: 'Token bot Telegram tidak ditemukan' }, 
//         { status: 500 }
//       );
//     }
    
//     const telegramApiUrl = `https://api.telegram.org/bot${token}/getUpdates?offset=${offset}&limit=100`;
//     const response = await fetch(telegramApiUrl, { cache: 'no-store' });
    
//     if (!response.ok) {
//       return NextResponse.json(
//         { error: 'Gagal mengambil data dari Telegram API' }, 
//         { status: 500 }
//       );
//     }

//     const data = await response.json();
    
//     if (data.ok) {
//       // Ambil semua pesan dari grup monitoring
//       const groupMessages = data.result.filter((update: any) => {
//         const chatTitle = update.message?.chat?.title || update.channel_post?.chat?.title;
//         return chatTitle && chatTitle.toLowerCase().includes('klinux agent monitoring');
//       });
      
//       return NextResponse.json(groupMessages);
//     } else {
//       return NextResponse.json(
//         { error: data.description || 'Unknown error' }, 
//         { status: 500 }
//       );
//     }
//   } catch (error) {
//     return NextResponse.json(
//       { error: 'Internal server error' }, 
//       { status: 500 }
//     );
//   }
// }