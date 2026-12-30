// Everything personal lives in this file. A new customer = a new copy of this file, their photos and their voice.
window.GIFT = {
  to: 'Meera', from: 'Kabir', since: 'August 2021', trainNo: '14021',
  note: 'Five stops. One is a secret.',
  stops: [
    { hi: 'पुस्तकालय', name: 'The Library', when: 'August 2021', sky: 'rain', say: 'Come, sit with me. This is where it all began.', photo: 'photos/library.svg',
      game: { type: 'catch', title: 'Save the books from the rain', how: 'Slide your umbrella to catch 10 books. Let the phones fall.', good: ['📕', '📗', '📘', '📙'], bad: '📱', goal: 10 },
      memory: 'It was raining and you had the last dry table. You moved your bag without looking up. I read the same page for an hour.' },
    { hi: 'पुरी', name: 'Puri Beach Road', when: 'January 2023', sky: 'sunset', say: 'I still think about that day.', photo: 'photos/scooter.svg',
      game: { type: 'puzzle', title: 'Put this day back together', how: 'Tap two pieces to swap them.' },
      memory: 'We ran out of petrol four kilometres from Puri. You pushed. I steered. You have brought this up at every family dinner since.' },
    { hi: 'रसोई', name: 'Our First Kitchen', when: 'June 2024', sky: 'evening', say: 'Our very first kitchen. Do you remember?', photo: 'photos/kitchen.svg',
      game: { type: 'quiz', title: 'Who said it?', how: 'Pick the guilty one.', lines: [
        { q: '“Rajma doesn’t need soaking.”', a: 'from', r: 'It does. I know that now.' },
        { q: '“Five minutes, I’m almost ready.”', a: 'to', r: 'Forty minutes. I have the screenshots.' },
        { q: '“I’m not crying, it’s the onions.”', a: 'from', r: 'There were no onions.' },
        { q: '“We are not buying another plant.”', a: 'to', r: 'You then bought three.' } ] },
      memory: 'The rajma was raw. You had two plates and called it “firm”. That was the day I stopped wondering.' },
    { hi: 'छत', name: 'The Roof', when: 'March 2025', sky: 'night', say: 'Almost there. Look up.', photo: 'photos/roof.svg',
      game: { type: 'stars', title: 'Join the stars', how: 'Tap them in order, starting from 1.' },
      memory: 'The power went out on your birthday, so we took the cake to the roof. You said it was the best one yet. It was a ₹90 cake.' }
  ],
  music: 'sound/ride.wav',
  end: { hi: 'घर', name: 'Home', sky: 'dawn', say: 'One last stop. I kept this one a secret.', audio: 'sound/voice.mp3?v=5' }
};
