// Every word in the game and on the posters, in English and in Hindi written with English letters.
// The film copy depends on who is playing: couple, friends, siblings or parents (see `by`).
// {a} drew first, {b} drew back. Keep the same number of titles in both languages: a link stores the title's number.
window.WORDS = {
en: {
  romance: { punch: ['It could have been an email.', 'One of them was already late.', 'Neither has slept since.'],
    titles: ['Two Hearts One Charger', 'Left On Seen', 'You Me And Traffic', 'Love On Low Battery', 'The Tea Went Cold', 'Last Seen 2:47'] },
  action: { punch: ['Someone will pay the bill.', 'The last slice did not survive.', 'Nobody has said sorry yet.'],
    titles: ['The Last Slice', 'The Parking Spot', 'Who Pays The Bill', 'The Remote Is Mine', 'The Window Seat', 'Justice Comes Tomorrow'] },
  horror: { punch: ['It was already too late.', 'The phone never stopped typing.', 'Somebody ate the cake.'],
    titles: ['Online Again', 'Three In The Morning', 'Typing... Typing...', 'Who Ate The Cake', 'No Reply', 'Come Home Darling'] },
  family: { punch: ['Forty relatives got involved.', 'Mum knew the whole time.', 'The neighbours know everything.'],
    titles: ['There In Five Minutes', 'When Is The Wedding', 'Put The Phone Down', 'What Will People Say', 'Who Is At Home', 'Eat Before You Go'] },
  quotes: ['My eyes are not that far apart.', 'That is not my nose.', 'I have a neck, actually.', 'I am calling my lawyer.', 'Who is this supposed to be?', 'My hair has never done that.', 'We are no longer friends.'],
  by: {
    friends: {
      comedy: { punch: ['They still owe each other money.', 'The plan was cancelled again.', 'Neither of them can draw.'], titles: ['Where Is My Money', 'Five Minutes Away', 'We Should Meet Soon', 'Ask The Group Chat', 'The Trip Got Cancelled', 'Give My Charger Back'] },
      family: { punch: ['The whole group got involved.', 'Screenshots were taken.', 'Nobody saw it coming.'], titles: ['Friendship Or Money', 'Left The Group', 'Only Blue Ticks', 'Who Told Them', 'Not Invited', 'Friendship Pending'] } },
    siblings: {
      comedy: { punch: ['The remote is still missing.', 'Nobody returned the charger.', 'Each of them blames the other.'], titles: ['It Was Not Me', 'Give My Charger Back', 'Who Ate My Share', 'That Is My T-Shirt', 'Get Out Of My Room', 'Two Idiots One House'] },
      family: { punch: ['Mum knew the whole time.', 'The neighbours heard everything.', 'Nobody has said sorry yet.'], titles: ['Mum Knows Everything', 'Who Is Her Favourite', 'The Favourite Child', 'Who Broke The TV', 'You Started It', 'Say Sorry Properly'] } },
    parents: {
      comedy: { punch: ['Forty-seven missed calls.', 'The password is on a piece of paper.', 'It was the phone’s fault.'], titles: ['Good Morning Forwarded', 'The Wifi Is Not Working', 'Which Button Do I Press', 'Did You Eat', 'Switch Off The Fan', 'Answer The Phone'] },
      family: { punch: ['Forty relatives got involved.', 'The food went cold.', 'The neighbours know everything.'], titles: ['Put The Phone Down', 'When I Was Your Age', 'What Will People Say', 'We Need To Talk', 'Who Is At Home', 'Eat Before You Go'] } }
  },
  notCouple: { 5: 'Seven Missed Calls' },
  met: { couple: 'They met {h}.', friends: 'They met {h}.', siblings: 'Still fighting about {h}.', parents: '“{h}”' }, pair: '{a} and {b}.', yours: 'Who would you draw?  '
},
hi: {
  romance: { punch: ['Baat ek message mein ho sakti thi.', 'Koi ek hamesha late aata hai.', 'Tab se neend gayab hai.'],
    titles: ['Do Dil Ek Charger', 'Seen Karke Bhool Gaye', 'Tum Main Aur Traffic', 'Pyaar Mein Low Battery', 'Chai Thandi Ho Gayi', 'Last Seen 2:47'] },
  action: { punch: ['Bill koi to dega.', 'Samose nahi bache.', 'Sorry abhi tak nahi aaya.'],
    titles: ['Aakhri Samosa', 'Parking Ka Badla', 'Bill Kaun Dega', 'Remote Mera Hai', 'Khidki Wali Seat', 'Insaaf Kal Milega'] },
  horror: { punch: ['Tab tak der ho chuki thi.', 'Typing kabhi ruki hi nahi.', 'Kheer gayab thi.'],
    titles: ['Woh Phir Online Hai', 'Raat Ke Teen Baje', 'Typing... Typing...', 'Kheer Kisne Khayi', 'Reply Nahi Aaya', 'Ghar Aa Ja Beta'] },
  family: { punch: ['Chaalis rishtedaar beech mein aa gaye.', 'Mummy ko sab pata tha.', 'Padosiyon ko sab pata hai.'],
    titles: ['Paanch Minute Mein Aaye', 'Shaadi Kab Hai', 'Phone Rakho Beta', 'Log Kya Kahenge', 'Ghar Pe Kaun Hai', 'Khaana Kha Ke Jaana'] },
  quotes: ['Meri aankhein itni door nahi hain.', 'Yeh meri naak nahi hai.', 'Meri gardan bhi hai, waise.', 'Mera vakeel tumse baat karega.', 'Yeh kaun hai?', 'Mere baal aise kabhi nahi the.', 'Dosti khatam.'],
  by: {
    friends: {
      comedy: { punch: ['Udhaari abhi baaki hai.', 'Plan phir se cancel ho gaya.', 'Drawing dono ki kharab hai.'], titles: ['Paise Wapas Kar', 'Bas Paanch Minute Door', 'Milte Hain Kabhi', 'Group Mein Pooch', 'Goa Plan Cancel', 'Mera Charger De'] },
      family: { punch: ['Poora group beech mein aa gaya.', 'Screenshots le liye gaye.', 'Kisi ne socha nahi tha.'], titles: ['Dosti Ya Udhaari', 'Group Left Kar Diya', 'Sirf Blue Tick', 'Kisne Bataya', 'Mujhe Nahi Bulaya', 'Dosti Pending Hai'] } },
    siblings: {
      comedy: { punch: ['Remote abhi bhi gayab hai.', 'Charger wapas nahi aaya.', 'Dono ne ek dusre ka naam liya.'], titles: ['Maine Nahi Kiya', 'Mera Charger De', 'Mera Hissa Kisne Khaya', 'Meri T-Shirt Hai', 'Mere Room Se Nikal', 'Ek Ghar Do Namoone'] },
      family: { punch: ['Mummy ko sab pata tha.', 'Padosiyon ne sab sun liya.', 'Sorry abhi tak nahi aaya.'], titles: ['Mummy Ko Sab Pata Hai', 'Mummy Ka Favourite Kaun', 'Ghar Ka Favourite', 'TV Kisne Toda', 'Shuru Kisne Kiya', 'Dhang Se Sorry Bol'] } },
    parents: {
      comedy: { punch: ['Saintalis missed calls.', 'Password kaagaz par likha hai.', 'Galti phone ki thi.'], titles: ['Good Morning Forwarded', 'Wifi Nahi Chal Raha', 'Kaunsa Button Dabana Hai', 'Khaana Khaya Kya', 'Pankha Band Karo', 'Phone Kyun Nahi Uthaya'] },
      family: { punch: ['Chaalis rishtedaar beech mein aa gaye.', 'Khaana thanda ho gaya.', 'Padosiyon ko sab pata hai.'], titles: ['Phone Rakho Beta', 'Hamare Zamane Mein', 'Log Kya Kahenge', 'Baat Karni Hai', 'Ghar Pe Kaun Hai', 'Khaana Kha Ke Jaana'] } }
  },
  notCouple: { 5: 'Saat Missed Call' },
  met: { couple: 'Pehli mulaqat: {h}.', friends: 'Pehli mulaqat: {h}.', siblings: 'Jhagda jaari hai: {h}.', parents: '“{h}”' }, pair: '{a} aur {b}.', yours: 'Tum kisko draw karoge?  '
}
};
window.TEXT = {
en: {
  lead: 'Draw each other badly. Get your own film poster.', begin: 'Start drawing', cast: 'Who is in this film?', yourName: 'Your name', theirName: 'Their name', kind: 'What kind of film?', who: 'Who are they to you?', friends: 'Friend', couple: 'Partner', siblings: 'Brother or sister', parents: 'Parent', romance: 'Romance', comedy: 'Comedy', action: 'Action', horror: 'Horror', family: 'Drama',
  askCouple: 'Where did you meet? (optional)', askFriends: 'Where did you meet? (optional)', askSiblings: 'What do you fight about? (optional)', askParents: 'What do they always say? (optional)', egCouple: 'in the library', egFriends: 'in the hostel mess', egSiblings: 'the TV remote', egParents: 'Have you eaten?', needNames: 'Write both names to continue.', toDraw: 'Next: draw them',
  readyT: 'You have {n} seconds to draw {b}', readyP: 'The clock starts when your finger touches the paper. {b} won’t see it until they draw you.', ready: 'I’m ready',
  drawWho: 'Draw {x}', thick: 'Thick', undo: 'Undo', auto: 'Draw for me', done: 'I’m done', more: 'Draw a little more of {x} first.', timeUp: 'Time’s up, but {x} has no face yet. Have another minute.',
  sendT: 'Now {b} has to draw you', sendP: '{b} sees your drawing only after drawing you back. Then the poster opens.', sendWa: 'Send on WhatsApp', copy: 'Copy link', pass: '{b} is here, pass the phone', making: 'Making your link...', copied: 'Link copied.', sendMsg: '{b}, I drew you. Draw me back to see it: {l}',
  callT: '{b}, {a} drew you', callP: 'Draw {a} back to see it. You get {n} seconds, and nobody expects talent.',
  thisIsYou: 'This is you, according to {x}', see: 'See the poster', sendTo: 'Send to {x}', shareFilm: 'Share this film', story: 'Add to my Story', follow: 'Follow @hellopitara for the next free game', storyTip: 'We copy the game link for you. On Instagram, tap Stickers, then Link, and paste it so people can tap to play.', storyMsg: 'Who would you draw? Play free: {l}', storyDone: 'Game link copied. Paste it with the Link sticker.', storySaved: 'Poster saved and game link copied.', copyFilm: 'Copy film link', retitle: 'Change the title', save: 'Save image', saved: 'Poster saved to your downloads.', again: 'Draw someone else', own: 'Make your own film', guestMsg: '{a} and {b} made a film: {w}. See it here: {l}', filmMsg: 'Our film is out: {w}. See it here: {l}',
  offer: 'Want a gift made only for them, with your photos and voice?', order: 'Order a custom gift',
  guestT: '{a} and {b} made a film', guestP: 'They drew each other in {n} seconds. This is the poster.', curtain: 'Open the curtain',
  offT: 'The drawing didn’t load', offP: 'Check your internet and try again.', goneT: 'This link doesn’t open a drawing', goneP: 'Part of the link may be missing. Ask for it again, or start your own.', privacy: 'Privacy', retry: 'Try again', fresh: 'Start a new film', wait: 'Opening the drawing...'
},
hi: {}
};
// The Hindi version keeps buttons and instructions in English. Only the lines with feeling are in Hindi.
window.TEXT.hi = { ...window.TEXT.en,
  lead: 'Ek dusre ko draw karo. Jitna bura, utna achha.',
  egCouple: 'library mein', egFriends: 'hostel ki mess', egSiblings: 'TV ka remote', egParents: 'Khaana khaya?',
  more: 'Itna sa? {x} ko thoda aur draw karo.', timeUp: 'Time khatam, par {x} ka chehra abhi bana nahi. Ek minute aur lo.',
  sendT: 'Ab {b} ki baari', sendMsg: '{b}, maine tumhe draw kiya hai 😂 Dekhna hai to pehle mujhe draw karo: {l}',
  callT: '{b}, {a} ne tumhe draw kiya', callP: 'Dekhna hai to pehle {a} ko draw karo. {n} seconds hain, aur talent ki zaroorat nahi.',
  thisIsYou: '{x} ke hisaab se tum aise ho', guestT: '{a} aur {b} ki film aa gayi', filmMsg: 'Hamari film aa gayi: {w}. Yahan dekho: {l}', guestMsg: '{a} aur {b} ki film: {w}. Yahan dekho: {l}', storyMsg: 'Tum kisko draw karoge? Free hai: {l}'
};
