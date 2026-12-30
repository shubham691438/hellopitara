// Every word in the game and on the posters, in English and in Hindi written with English letters.
// {a} drew first, {b} drew back. Keep the same number of titles in both languages: a link stores the title's number.
window.WORDS = {
en: {
  romance: { label: 'Romance', punch: ['It could have been an email.', 'One of them was already late.', 'Neither has slept since.'],
    titles: ['Two Hearts One Charger', 'Left On Seen', 'You Me And Traffic', 'Love On Low Battery', 'The Tea Went Cold', 'Last Seen 2:47'] },
  action: { label: 'Action', punch: ['Someone will pay the bill.', 'The last slice did not survive.', 'Nobody has said sorry yet.'],
    titles: ['The Last Slice', 'The Parking Spot', 'Who Pays The Bill', 'The Remote Is Mine', 'The Window Seat', 'Justice Comes Tomorrow'] },
  horror: { label: 'Horror', punch: ['It was already too late.', 'The phone never stopped typing.', 'Somebody ate the cake.'],
    titles: ['Online Again', 'Three In The Morning', 'Typing... Typing...', 'Who Ate The Cake', 'No Reply', 'Come Home Darling'] },
  family: { label: 'Family drama', punch: ['Forty relatives got involved.', 'Mum knew the whole time.', 'The neighbours know everything.'],
    titles: ['There In Five Minutes', 'When Is The Wedding', 'Put The Phone Down', 'What Will People Say', 'Who Is At Home', 'Eat Before You Go'] },
  quotes: ['My eyes are not that far apart.', 'That is not my nose.', 'I have a neck, actually.', 'I am calling my lawyer.', 'Who is this supposed to be?', 'My hair has never done that.', 'We are no longer friends.'],
  met: 'They met {h}.', pair: '{a} and {b}.', yours: 'Make yours: '
},
hi: {
  romance: { label: 'Romance', punch: ['Baat ek message mein ho sakti thi.', 'Koi ek hamesha late aata hai.', 'Tab se neend gayab hai.'],
    titles: ['Do Dil Ek Charger', 'Seen Karke Bhool Gaye', 'Tum Main Aur Traffic', 'Pyaar Mein Low Battery', 'Chai Thandi Ho Gayi', 'Last Seen 2:47'] },
  action: { label: 'Action', punch: ['Bill koi to dega.', 'Samose nahi bache.', 'Sorry abhi tak nahi aaya.'],
    titles: ['Aakhri Samosa', 'Parking Ka Badla', 'Bill Kaun Dega', 'Remote Mera Hai', 'Khidki Wali Seat', 'Insaaf Kal Milega'] },
  horror: { label: 'Horror', punch: ['Tab tak der ho chuki thi.', 'Typing kabhi ruki hi nahi.', 'Kheer gayab thi.'],
    titles: ['Woh Phir Online Hai', 'Raat Ke Teen Baje', 'Typing... Typing...', 'Kheer Kisne Khayi', 'Reply Nahi Aaya', 'Ghar Aa Ja Beta'] },
  family: { label: 'Family drama', punch: ['Chaalis rishtedaar beech mein aa gaye.', 'Mummy ko sab pata tha.', 'Padosiyon ko sab pata hai.'],
    titles: ['Paanch Minute Mein Aaye', 'Shaadi Kab Hai', 'Phone Rakho Beta', 'Log Kya Kahenge', 'Ghar Pe Kaun Hai', 'Khaana Kha Ke Jaana'] },
  quotes: ['Meri aankhein itni door nahi hain.', 'Yeh meri naak nahi hai.', 'Meri gardan bhi hai, waise.', 'Mera vakeel tumse baat karega.', 'Yeh kaun hai?', 'Mere baal aise kabhi nahi the.', 'Dosti khatam.'],
  met: 'Pehli mulaqat: {h}.', pair: '{a} aur {b}.', yours: 'Apna banao: '
}
};
window.TEXT = {
en: {
  lead: 'Draw each other badly. Get your own film poster.', begin: 'Start drawing', cast: 'Who is in this film?', yourName: 'Your name', theirName: 'Their name', kind: 'What kind of film?', where: 'Where did you meet? (optional)', whereEg: 'in the hostel mess', needNames: 'Write both names to continue.', toDraw: 'Next: draw them',
  readyT: 'You have {n} seconds to draw {b}', readyP: 'The clock starts when your finger touches the paper. {b} won’t see it until they draw you.', ready: 'I’m ready',
  drawWho: 'Draw {x}', thick: 'Thick', undo: 'Undo', auto: 'Draw for me', done: 'I’m done', more: 'Draw a little more of {x} first.', timeUp: 'Time’s up, but {x} has no face yet. Have another minute.',
  sendT: 'Now {b} has to draw you', sendP: '{b} sees your drawing only after drawing you back. Then the poster opens.', sendWa: 'Send on WhatsApp', copy: 'Copy link', pass: '{b} is here, pass the phone', making: 'Making your link...', copied: 'Link copied.', sendMsg: '{b}, I drew you. Draw me back to see it: {l}',
  callT: '{b}, {a} drew you', callP: 'Draw {a} back to see it. You get {n} seconds, and nobody expects talent.',
  thisIsYou: 'This is you, according to {x}', see: 'See the poster', share: 'Share the poster', sendTo: 'Send the link to {x}', retitle: 'Change the title', save: 'Save image', saved: 'Poster saved to your downloads.', again: 'Make one with someone else', filmMsg: 'Our film is out: {w}. See it here: {l}',
  offer: 'Want a gift made only for them, with your photos and voice?', order: 'Order a custom gift',
  guestT: '{a} and {b} made a film', guestP: 'They drew each other in {n} seconds. This is the poster.', curtain: 'Open the curtain',
  offT: 'The drawing didn’t load', offP: 'Check your internet and try again.', goneT: 'This link doesn’t open a drawing', goneP: 'Part of the link may be missing. Ask for it again, or start your own.', retry: 'Try again', fresh: 'Start a new film', wait: 'Opening the drawing...'
},
hi: {
  lead: 'Ek dusre ko bura draw karo. Apna film poster pao.', begin: 'Drawing shuru karo', cast: 'Is film mein kaun hai?', yourName: 'Tumhara naam', theirName: 'Unka naam', kind: 'Kaisi film hai?', where: 'Pehli baar kahan mile? (optional)', whereEg: 'hostel ki mess', needNames: 'Aage badhne ke liye dono naam likho.', toDraw: 'Ab drawing banao',
  readyT: '{b} ko draw karne ke liye {n} second hain', readyP: 'Ungli kaagaz par lagte hi time shuru. Jab tak {b} tumhe draw na kare, yeh drawing chhupi rahegi.', ready: 'Main ready hoon',
  drawWho: '{x} ko draw karo', thick: 'Mota', undo: 'Hatao', auto: 'Tum bana do', done: 'Ho gaya', more: 'Pehle {x} ko thoda aur draw karo.', timeUp: 'Time khatam, par {x} ka chehra abhi bana nahi. Ek minute aur lo.',
  sendT: 'Ab {b} ki baari', sendP: 'Pehle {b} tumhe draw kare, tab tumhari drawing dikhegi. Phir poster khulega.', sendWa: 'WhatsApp par bhejo', copy: 'Link copy karo', pass: '{b} yahin hai, phone do', making: 'Link ban raha hai...', copied: 'Link copy ho gaya.', sendMsg: '{b}, maine tumhe draw kiya hai. Dekhna hai to pehle mujhe draw karo: {l}',
  callT: '{b}, {a} ne tumhe draw kiya', callP: 'Dekhna hai to pehle {a} ko draw karo. {n} second hain, aur talent ki zaroorat nahi.',
  thisIsYou: '{x} ke hisaab se tum aise ho', see: 'Poster dekho', share: 'Poster share karo', sendTo: '{x} ko link bhejo', retitle: 'Naam badlo', save: 'Photo save karo', saved: 'Poster downloads mein save ho gaya.', again: 'Kisi aur ke saath banao', filmMsg: 'Hamari film aa gayi: {w}. Yahan dekho: {l}',
  offer: 'Sirf unke liye gift chahiye, tumhari photos aur awaaz ke saath?', order: 'Custom gift order karo',
  guestT: '{a} aur {b} ki film aa gayi', guestP: 'Dono ne ek dusre ko {n} second mein draw kiya. Yeh raha poster.', curtain: 'Parda kholo',
  offT: 'Drawing load nahi hui', offP: 'Internet check karke phir try karo.', goneT: 'Is link mein drawing nahi mili', goneP: 'Shayad link adhoora hai. Link phir se maango, ya apni film shuru karo.', retry: 'Phir try karo', fresh: 'Nayi film shuru karo', wait: 'Drawing khul rahi hai...'
}
};
